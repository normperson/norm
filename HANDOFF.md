# UTM 관리 툴 — 세션 인수인계

## 현재 상태
- 레포: normperson/norm
- 브랜치: `claude/utm-management-tool-LdjP4`
- 레포 상태: 거의 빈 상태 (README.md, 1.html, coding.jpg만 있음)
- 디자인: 피그마에서 작업 중, 아직 코드 구현 시작 안 함

## 즉시 해야 할 것: Figma MCP 연결
리모트 환경에서 아래 실행:
```bash
claude mcp add --transport http figma https://mcp.figma.com/mcp
```
그 후 OAuth 인증:
```
/mcp auth figma
```
연결 확인 후 아래 피그마 파일 접근:
- https://www.figma.com/make/xtOPPpDFZeNML57SVgnEJ4/파일-기반-디자인-구현

## 프로젝트 개요
서울베스트비뇨의학과의 광고 → 유입 → 상담 → 수술 전체 경로를
캠페인/소재 단위까지 추적하는 웹 앱.

### 핵심 문제 3가지
1. CRM에 "메타에서 왔다"만 기록됨 → 캠페인/소재 단위 추적 불가
2. 랜딩페이지가 다양하여 UTM 캡처 통일 안 됨
3. 매체명 입력 혼용 (meta, Meta, 메타, facebook)

### 해결 방식
- UTM 생성 시 네이밍 규칙 시스템 강제
- 단축 URL + 리다이렉트 허브로 클릭 추적 (snubest.kr/go/xxxxx)
- 캠페인/소재 체계적 등록, 태깅, 관리

## 아키텍처
```
광고 매체 (Meta, TikTok, 네이버, 구글, 당근)
    │ 단축 URL 삽입: snubest.kr/go/ps01
    ▼
리다이렉트 허브 (snubest.kr/go/)
    │ 1. 클릭 로그 기록 (url_clicks)
    │ 2. UTM 파라미터 DB 저장
    │ 3. 실제 랜딩페이지로 302 리다이렉트
    ▼
랜딩페이지 (자체/외부/매체별)
    │ 환자가 상담 폼 제출 or 전화
    ▼
CRM (snubest.dbmg.kr)
    │ 자체 랜딩: 폼 히든필드로 UTM 전달
    │ 외부 랜딩: 시간+매체 역매칭 (추후)
```

## 사용자
| 사용자 | 역할 | 주 사용 화면 |
|--------|------|-------------|
| ACH (원장) | 성과 확인, 전략 판단 | 대시보드, 광고비 |
| 광고 운영자 | 광고 세팅, 소재 관리 | UTM 생성, 캠페인 라이브러리 |

## 화면 구성 (6개)
1. **UTM 생성 + 단축 URL** — 매체/캠페인/소재 선택 → UTM 자동 생성 → 단축 URL
2. **캠페인/소재 라이브러리** — 캠페인 아코디언, 소재 태깅/썸네일/상세
3. **유입 추적 대시보드** — 요약 카드, 일별 추이 차트, 매체별 드릴다운 테이블
4. **광고비 관리** — 일별 매체별 지출, 수동 입력, 마크업 계산
5. **CRM 연동 모니터** — UTM 전달 성공률, 매칭 상태, 실시간 로그
6. **클릭 로그** — 필터 조회, 시간대별 히트맵, 단축URL별 성과

## DB 스키마 (PostgreSQL, snubest_analytics DB)
```sql
CREATE TABLE url_redirects (
    short_code    TEXT        PRIMARY KEY,
    destination   TEXT        NOT NULL,
    source        TEXT,
    campaign_id   TEXT,
    content_id    TEXT,
    utm_full      TEXT,
    created_at    TIMESTAMP   DEFAULT NOW(),
    is_active     BOOLEAN     DEFAULT TRUE
);

CREATE TABLE url_clicks (
    id            SERIAL      PRIMARY KEY,
    short_code    TEXT         NOT NULL,
    clicked_at    TIMESTAMP   DEFAULT NOW(),
    ip_hash       TEXT,
    user_agent    TEXT,
    referer       TEXT
);
CREATE INDEX idx_uc_short_code ON url_clicks(short_code);
CREATE INDEX idx_uc_clicked_at ON url_clicks(clicked_at);

CREATE TABLE campaigns (
    id            TEXT        PRIMARY KEY,
    name          TEXT        NOT NULL,
    source        TEXT        NOT NULL,
    status        TEXT        DEFAULT 'active',
    created_at    TIMESTAMP   DEFAULT NOW(),
    notes         TEXT
);

CREATE TABLE creatives (
    id            TEXT        PRIMARY KEY,
    campaign_id   TEXT        REFERENCES campaigns(id),
    name          TEXT        NOT NULL,
    format        TEXT,
    message_type  TEXT,
    tone          TEXT,
    appeal_point  TEXT,
    file_location TEXT,
    thumbnail_url TEXT,
    status        TEXT        DEFAULT 'active',
    created_at    TIMESTAMP   DEFAULT NOW(),
    tags          TEXT[],
    notes         TEXT
);
```

## 팀 구성 (에이전트 4명)
```
Agent 1: 인프라/백엔드 코어
  - DB 스키마 + 마이그레이션
  - 리다이렉트 허브 (snubest.kr/go/)
  - API 서버 셋업 (라우팅, 인증, 미들웨어)
  - 배포 설정 (가비아)

Agent 2: 비즈니스 로직 백엔드
  - UTM 생성 엔진 + 네이밍 규칙 강제
  - 캠페인/소재 CRUD API
  - 광고비 API (자동수집 + 수동입력 + 마크업)
  - CRM 연동 매칭 로직

Agent 3: 프론트엔드 A (핵심 화면)
  - 공통 레이아웃 + 사이드바 + 디자인 시스템
  - 화면 1: UTM 생성 + 단축 URL
  - 화면 2: 캠페인/소재 라이브러리
  - 화면 6: 클릭 로그

Agent 4: 프론트엔드 B (대시보드/모니터)
  - 화면 3: 유입 추적 대시보드 (차트, 드릴다운)
  - 화면 4: 광고비 관리 (인라인 편집, 도넛차트)
  - 화면 5: CRM 연동 모니터 (실시간 피드)
```

## 작업 순서
```
Phase 1 (병렬):
  Agent 1 → DB 스키마 + 리다이렉트 허브 + API 뼈대
  Agent 3 → 공통 레이아웃 + 사이드바 + 디자인 시스템

Phase 2 (Agent 1 완료 후):
  Agent 2 → UTM API → 캠페인 CRUD → 광고비 → CRM 연동
  Agent 3 → 화면 1 → 화면 2
  Agent 4 → 화면 3 → 화면 4

Phase 3 (마무리):
  Agent 3 → 화면 6
  Agent 4 → 화면 5
  Agent 1 → 배포 + 통합 테스트
```

## 기술 스택
| 레이어 | 선택 |
|--------|------|
| 프론트엔드 | Next.js (App Router) + Tailwind + shadcn/ui |
| 차트 | Recharts 또는 Tremor |
| 백엔드 API | Next.js API Routes (풀스택) |
| DB | PostgreSQL (기존 snubest_analytics) |
| 리다이렉트 허브 | Next.js middleware 또는 별도 Express |
| 배포 | 가비아 클라우드 (Docker) |

## 디자인 톤
- 의료/비즈니스, 클린하고 전문적
- 사이드바 네비게이션 (좌측 고정)
- 메인 컬러: #2563EB
- 한국어 UI, 데스크톱 우선 (1440px)

## 다음 액션
1. Figma MCP 연결 후 디자인 파일 확인
2. 디자인 확정되면 프로젝트 초기 셋업 (Next.js + DB)
3. Phase 1부터 구현 시작
