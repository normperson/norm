'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, ExternalLink, Upload } from 'lucide-react';
import type { Campaign } from '@/types';
import {
  getPlatformDisplayName,
  getPlatformColor,
  getStatusColor,
  getStatusLabel,
  formatCurrency,
  formatNumber,
  formatPercent,
  buildUTMUrl,
} from '@/lib/utils';

export default function CampaignDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [campaign, setCampaign] = useState<Campaign | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/campaigns?id=${params.id}`)
      .then((r) => r.json())
      .then((data) => {
        setCampaign(data);
        setLoading(false);
      });
  }, [params.id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">로딩 중...</div>
      </div>
    );
  }

  if (!campaign) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">캠페인을 찾을 수 없습니다</p>
        <Link href="/campaigns" className="text-primary-600 mt-2 inline-block">
          목록으로 돌아가기
        </Link>
      </div>
    );
  }

  const utmUrl = buildUTMUrl(campaign.landingPageUrl, campaign.utmParams);

  return (
    <div className="max-w-4xl">
      <button onClick={() => router.back()} className="flex items-center gap-1 text-gray-500 hover:text-gray-700 mb-6">
        <ArrowLeft className="w-4 h-4" />
        뒤로가기
      </button>

      <div className="flex items-start justify-between mb-8">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className={`px-2 py-1 rounded text-xs font-medium ${getPlatformColor(campaign.platform)}`}>
              {getPlatformDisplayName(campaign.platform)}
            </span>
            <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(campaign.status)}`}>
              {getStatusLabel(campaign.status)}
            </span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">{campaign.name}</h1>
          <p className="text-gray-500 mt-1">{campaign.campaignGroupName}</p>
        </div>
      </div>

      {/* 성과 지표 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          { label: '노출', value: formatNumber(campaign.metrics.impressions) },
          { label: '클릭', value: formatNumber(campaign.metrics.clicks) },
          { label: 'CTR', value: formatPercent(campaign.metrics.ctr) },
          { label: 'CPC', value: formatCurrency(campaign.metrics.cpc) },
          { label: '전환', value: formatNumber(campaign.metrics.conversions) },
          { label: 'CPA', value: formatCurrency(campaign.metrics.cpa) },
          { label: '지출', value: formatCurrency(campaign.metrics.spend) },
          { label: 'ROAS', value: `${campaign.metrics.roas.toFixed(1)}x` },
        ].map((metric) => (
          <div key={metric.label} className="card text-center">
            <p className="text-xs text-gray-500 mb-1">{metric.label}</p>
            <p className="text-lg font-bold">{metric.value}</p>
          </div>
        ))}
      </div>

      {/* 소재 */}
      <div className="card mb-6">
        <h2 className="text-lg font-semibold mb-4">소재 ({campaign.creatives.length}개)</h2>
        <div className="space-y-2">
          {campaign.creatives.map((creative) => (
            <div key={creative.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
              <Upload className="w-4 h-4 text-gray-400" />
              <span className="font-medium text-sm">{creative.name}</span>
              <span className="text-xs text-gray-400 px-2 py-0.5 bg-gray-200 rounded">
                {creative.type}
              </span>
              {creative.dimensions && (
                <span className="text-xs text-gray-400">{creative.dimensions}</span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* UTM & 랜딩페이지 */}
      <div className="card mb-6">
        <h2 className="text-lg font-semibold mb-4">UTM & 랜딩페이지</h2>
        <div className="space-y-3 text-sm">
          <div className="grid grid-cols-2 gap-2">
            <span className="text-gray-500">utm_source</span>
            <span className="font-mono">{campaign.utmParams.source}</span>
            <span className="text-gray-500">utm_medium</span>
            <span className="font-mono">{campaign.utmParams.medium}</span>
            <span className="text-gray-500">utm_campaign</span>
            <span className="font-mono">{campaign.utmParams.campaign}</span>
            {campaign.utmParams.term && (
              <>
                <span className="text-gray-500">utm_term</span>
                <span className="font-mono">{campaign.utmParams.term}</span>
              </>
            )}
            {campaign.utmParams.content && (
              <>
                <span className="text-gray-500">utm_content</span>
                <span className="font-mono">{campaign.utmParams.content}</span>
              </>
            )}
          </div>
          <div className="mt-4 p-3 bg-blue-50 rounded-lg">
            <p className="text-xs text-blue-600 font-medium mb-1">최종 URL:</p>
            <p className="text-xs text-blue-800 font-mono break-all flex items-center gap-1">
              {utmUrl}
              <ExternalLink className="w-3 h-3 flex-shrink-0" />
            </p>
          </div>
        </div>
      </div>

      {/* 예산 & 일정 */}
      <div className="card">
        <h2 className="text-lg font-semibold mb-4">예산 & 일정</h2>
        <div className="grid grid-cols-2 gap-2 text-sm">
          <span className="text-gray-500">총 예산</span>
          <span className="font-medium">{formatCurrency(campaign.budget, campaign.currency)}</span>
          <span className="text-gray-500">시작일</span>
          <span>{campaign.startDate}</span>
          <span className="text-gray-500">종료일</span>
          <span>{campaign.endDate || '미정'}</span>
          <span className="text-gray-500">CRM 연동</span>
          <span>{campaign.crmConnectionId || '미연결'}</span>
        </div>
      </div>
    </div>
  );
}
