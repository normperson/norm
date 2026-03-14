'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Upload, X, Plus } from 'lucide-react';
import type { PlatformConnection, LandingPage, CRMConnection, PlatformType, Creative } from '@/types';
import { v4 as uuidv4 } from 'uuid';

export default function NewCampaignPage() {
  const router = useRouter();
  const [platforms, setPlatforms] = useState<PlatformConnection[]>([]);
  const [landingPages, setLandingPages] = useState<LandingPage[]>([]);
  const [crmConnections, setCrmConnections] = useState<CRMConnection[]>([]);
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    name: '',
    platform: '' as PlatformType | '',
    accountId: '',
    campaignGroupId: '',
    campaignGroupName: '',
    status: 'draft' as const,
    budget: 0,
    currency: 'KRW',
    startDate: '',
    endDate: '',
    landingPageId: '',
    landingPageUrl: '',
    crmConnectionId: '',
    utmSource: '',
    utmMedium: '',
    utmCampaign: '',
    utmTerm: '',
    utmContent: '',
  });

  const [creatives, setCreatives] = useState<Creative[]>([]);
  const [newCreativeName, setNewCreativeName] = useState('');
  const [newCreativeType, setNewCreativeType] = useState<Creative['type']>('image');

  useEffect(() => {
    Promise.all([
      fetch('/api/platforms').then((r) => r.json()),
      fetch('/api/landing-pages').then((r) => r.json()),
      fetch('/api/crm').then((r) => r.json()),
    ]).then(([p, l, c]) => {
      setPlatforms(p);
      setLandingPages(l);
      setCrmConnections(c);
      setLoading(false);
    });
  }, []);

  const handleAddCreative = () => {
    if (!newCreativeName) return;
    setCreatives([
      ...creatives,
      {
        id: uuidv4(),
        name: newCreativeName,
        type: newCreativeType,
        fileUrl: `/uploads/${newCreativeName}`,
      },
    ]);
    setNewCreativeName('');
  };

  const handleRemoveCreative = (id: string) => {
    setCreatives(creatives.filter((c) => c.id !== id));
  };

  const handleLandingPageChange = (lpId: string) => {
    const lp = landingPages.find((l) => l.id === lpId);
    setForm({
      ...form,
      landingPageId: lpId,
      landingPageUrl: lp?.url || '',
    });
  };

  const handlePlatformChange = (platform: PlatformType) => {
    const conn = platforms.find((p) => p.platform === platform && p.status === 'connected');
    setForm({
      ...form,
      platform,
      accountId: conn?.accountId || '',
      utmSource: platform === 'meta' ? 'facebook' : platform,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await fetch('/api/campaigns', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: form.name,
        platform: form.platform,
        accountId: form.accountId,
        campaignGroupId: form.campaignGroupId || `cg_${uuidv4().slice(0, 8)}`,
        campaignGroupName: form.campaignGroupName,
        status: form.status,
        creatives,
        utmParams: {
          source: form.utmSource,
          medium: form.utmMedium,
          campaign: form.utmCampaign,
          term: form.utmTerm || undefined,
          content: form.utmContent || undefined,
        },
        landingPageId: form.landingPageId,
        landingPageUrl: form.landingPageUrl,
        crmConnectionId: form.crmConnectionId,
        budget: form.budget,
        currency: form.currency,
        startDate: form.startDate,
        endDate: form.endDate || undefined,
      }),
    });
    router.push('/campaigns');
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">로딩 중...</div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">새 캠페인 만들기</h1>
        <p className="text-gray-500 mt-1">소재 업로드, UTM 설정, 랜딩페이지 연결을 한번에 진행합니다</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* 기본 정보 */}
        <div className="card">
          <h2 className="text-lg font-semibold mb-4">기본 정보</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="label">캠페인 이름</label>
              <input
                type="text"
                className="input-field"
                placeholder="캠페인 이름을 입력하세요"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="label">광고 플랫폼</label>
              <select
                className="select-field"
                value={form.platform}
                onChange={(e) => handlePlatformChange(e.target.value as PlatformType)}
                required
              >
                <option value="">플랫폼 선택</option>
                {platforms
                  .filter((p) => p.status === 'connected')
                  .map((p) => (
                    <option key={p.id} value={p.platform}>
                      {p.name}
                    </option>
                  ))}
              </select>
            </div>
            <div>
              <label className="label">캠페인 그룹</label>
              <input
                type="text"
                className="input-field"
                placeholder="캠페인 그룹 이름"
                value={form.campaignGroupName}
                onChange={(e) => setForm({ ...form, campaignGroupName: e.target.value })}
              />
            </div>
            <div>
              <label className="label">예산</label>
              <input
                type="number"
                className="input-field"
                placeholder="예산 (KRW)"
                value={form.budget || ''}
                onChange={(e) => setForm({ ...form, budget: Number(e.target.value) })}
              />
            </div>
            <div>
              <label className="label">시작일</label>
              <input
                type="date"
                className="input-field"
                value={form.startDate}
                onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="label">종료일 (선택)</label>
              <input
                type="date"
                className="input-field"
                value={form.endDate}
                onChange={(e) => setForm({ ...form, endDate: e.target.value })}
              />
            </div>
          </div>
        </div>

        {/* 소재 업로드 */}
        <div className="card">
          <h2 className="text-lg font-semibold mb-4">소재 관리</h2>
          <div className="flex gap-2 mb-4">
            <select
              className="select-field w-32"
              value={newCreativeType}
              onChange={(e) => setNewCreativeType(e.target.value as Creative['type'])}
            >
              <option value="image">이미지</option>
              <option value="video">비디오</option>
              <option value="carousel">캐러셀</option>
              <option value="text">텍스트</option>
            </select>
            <input
              type="text"
              className="input-field flex-1"
              placeholder="소재 파일명 (예: spring_banner_01.jpg)"
              value={newCreativeName}
              onChange={(e) => setNewCreativeName(e.target.value)}
            />
            <button type="button" onClick={handleAddCreative} className="btn-secondary flex items-center gap-1">
              <Plus className="w-4 h-4" />
              추가
            </button>
          </div>

          {creatives.length > 0 ? (
            <div className="space-y-2">
              {creatives.map((creative) => (
                <div
                  key={creative.id}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <Upload className="w-4 h-4 text-gray-400" />
                    <span className="text-sm font-medium">{creative.name}</span>
                    <span className="text-xs text-gray-400 px-2 py-0.5 bg-gray-200 rounded">
                      {creative.type}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveCreative(creative.id)}
                    className="text-gray-400 hover:text-red-500"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-400 border-2 border-dashed border-gray-200 rounded-lg">
              <Upload className="w-8 h-8 mx-auto mb-2" />
              <p className="text-sm">소재를 추가하세요</p>
            </div>
          )}
        </div>

        {/* UTM 설정 */}
        <div className="card">
          <h2 className="text-lg font-semibold mb-4">UTM 파라미터 설정</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">utm_source *</label>
              <input
                type="text"
                className="input-field"
                placeholder="예: google, facebook, tiktok"
                value={form.utmSource}
                onChange={(e) => setForm({ ...form, utmSource: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="label">utm_medium *</label>
              <input
                type="text"
                className="input-field"
                placeholder="예: cpc, paid_social, display"
                value={form.utmMedium}
                onChange={(e) => setForm({ ...form, utmMedium: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="label">utm_campaign *</label>
              <input
                type="text"
                className="input-field"
                placeholder="예: spring_2026_promo"
                value={form.utmCampaign}
                onChange={(e) => setForm({ ...form, utmCampaign: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="label">utm_term</label>
              <input
                type="text"
                className="input-field"
                placeholder="예: 키워드 (선택사항)"
                value={form.utmTerm}
                onChange={(e) => setForm({ ...form, utmTerm: e.target.value })}
              />
            </div>
            <div>
              <label className="label">utm_content</label>
              <input
                type="text"
                className="input-field"
                placeholder="예: banner_v1 (선택사항)"
                value={form.utmContent}
                onChange={(e) => setForm({ ...form, utmContent: e.target.value })}
              />
            </div>
          </div>
          {form.landingPageUrl && form.utmSource && (
            <div className="mt-4 p-3 bg-blue-50 rounded-lg">
              <p className="text-xs text-blue-600 font-medium mb-1">생성될 UTM URL 미리보기:</p>
              <p className="text-xs text-blue-800 font-mono break-all">
                {form.landingPageUrl}
                ?utm_source={form.utmSource}
                &utm_medium={form.utmMedium}
                &utm_campaign={form.utmCampaign}
                {form.utmTerm && `&utm_term=${form.utmTerm}`}
                {form.utmContent && `&utm_content=${form.utmContent}`}
              </p>
            </div>
          )}
        </div>

        {/* 랜딩페이지 연결 */}
        <div className="card">
          <h2 className="text-lg font-semibold mb-4">랜딩페이지 연결</h2>
          <div>
            <label className="label">랜딩페이지 선택</label>
            <select
              className="select-field"
              value={form.landingPageId}
              onChange={(e) => handleLandingPageChange(e.target.value)}
              required
            >
              <option value="">랜딩페이지를 선택하세요</option>
              {landingPages.map((lp) => (
                <option key={lp.id} value={lp.id}>
                  {lp.name} ({lp.url})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* CRM 연결 */}
        <div className="card">
          <h2 className="text-lg font-semibold mb-4">CRM 연동</h2>
          <div>
            <label className="label">CRM 연결 선택</label>
            <select
              className="select-field"
              value={form.crmConnectionId}
              onChange={(e) => setForm({ ...form, crmConnectionId: e.target.value })}
            >
              <option value="">CRM 연결 선택 (선택사항)</option>
              {crmConnections
                .filter((c) => c.status === 'connected')
                .map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.type})
                  </option>
                ))}
            </select>
            <p className="text-xs text-gray-400 mt-1">
              CRM을 연결하면 전환 데이터가 자동으로 동기화됩니다
            </p>
          </div>
        </div>

        {/* Submit */}
        <div className="flex gap-3">
          <button type="submit" className="btn-primary">
            캠페인 생성
          </button>
          <button type="button" onClick={() => router.back()} className="btn-secondary">
            취소
          </button>
        </div>
      </form>
    </div>
  );
}
