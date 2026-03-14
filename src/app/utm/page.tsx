'use client';

import { useEffect, useState } from 'react';
import { Link2, Copy, Check, ExternalLink } from 'lucide-react';
import type { Campaign } from '@/types';
import {
  getPlatformDisplayName,
  getPlatformColor,
  getStatusLabel,
  buildUTMUrl,
} from '@/lib/utils';

export default function UTMPage() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // UTM Builder state
  const [builder, setBuilder] = useState({
    baseUrl: '',
    source: '',
    medium: '',
    campaign: '',
    term: '',
    content: '',
  });

  useEffect(() => {
    fetch('/api/campaigns')
      .then((r) => r.json())
      .then((data) => {
        setCampaigns(data);
        setLoading(false);
      });
  }, []);

  const builtUrl =
    builder.baseUrl && builder.source
      ? buildUTMUrl(builder.baseUrl, {
          source: builder.source,
          medium: builder.medium,
          campaign: builder.campaign,
          term: builder.term || undefined,
          content: builder.content || undefined,
        })
      : '';

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">UTM 설정</h1>
        <p className="text-gray-500 mt-1">
          캠페인별 UTM 파라미터를 관리하고 URL을 생성합니다
        </p>
      </div>

      {/* UTM Builder */}
      <div className="card mb-8">
        <h2 className="text-lg font-semibold mb-4">UTM URL 빌더</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label className="label">기본 URL</label>
            <input
              type="url"
              className="input-field"
              placeholder="https://example.com/landing-page"
              value={builder.baseUrl}
              onChange={(e) => setBuilder({ ...builder, baseUrl: e.target.value })}
            />
          </div>
          <div>
            <label className="label">utm_source *</label>
            <input
              type="text"
              className="input-field"
              placeholder="google, facebook, tiktok"
              value={builder.source}
              onChange={(e) => setBuilder({ ...builder, source: e.target.value })}
            />
          </div>
          <div>
            <label className="label">utm_medium *</label>
            <input
              type="text"
              className="input-field"
              placeholder="cpc, paid_social, email"
              value={builder.medium}
              onChange={(e) => setBuilder({ ...builder, medium: e.target.value })}
            />
          </div>
          <div>
            <label className="label">utm_campaign *</label>
            <input
              type="text"
              className="input-field"
              placeholder="spring_2026_promo"
              value={builder.campaign}
              onChange={(e) => setBuilder({ ...builder, campaign: e.target.value })}
            />
          </div>
          <div>
            <label className="label">utm_term</label>
            <input
              type="text"
              className="input-field"
              placeholder="키워드 (선택)"
              value={builder.term}
              onChange={(e) => setBuilder({ ...builder, term: e.target.value })}
            />
          </div>
          <div>
            <label className="label">utm_content</label>
            <input
              type="text"
              className="input-field"
              placeholder="콘텐츠 구분 (선택)"
              value={builder.content}
              onChange={(e) => setBuilder({ ...builder, content: e.target.value })}
            />
          </div>
        </div>

        {builtUrl && (
          <div className="mt-4 p-4 bg-green-50 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-medium text-green-700">생성된 URL:</p>
              <button
                onClick={() => handleCopy(builtUrl, 'builder')}
                className="flex items-center gap-1 text-sm text-green-600 hover:text-green-800"
              >
                {copiedId === 'builder' ? (
                  <Check className="w-4 h-4" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
                {copiedId === 'builder' ? '복사됨!' : '복사'}
              </button>
            </div>
            <p className="text-sm font-mono text-green-800 break-all">{builtUrl}</p>
          </div>
        )}
      </div>

      {/* Campaign UTM List */}
      <div className="card">
        <h2 className="text-lg font-semibold mb-4">캠페인별 UTM 현황</h2>
        {loading ? (
          <p className="text-gray-500">로딩 중...</p>
        ) : (
          <div className="space-y-4">
            {campaigns.map((campaign) => {
              const fullUrl = buildUTMUrl(campaign.landingPageUrl, campaign.utmParams);
              return (
                <div key={campaign.id} className="p-4 border border-gray-200 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${getPlatformColor(campaign.platform)}`}>
                      {getPlatformDisplayName(campaign.platform)}
                    </span>
                    <span className="font-medium">{campaign.name}</span>
                    <span className="text-xs text-gray-400">{getStatusLabel(campaign.status)}</span>
                  </div>
                  <div className="grid grid-cols-5 gap-2 text-xs mb-3">
                    <div>
                      <span className="text-gray-400 block">source</span>
                      <span className="font-mono">{campaign.utmParams.source}</span>
                    </div>
                    <div>
                      <span className="text-gray-400 block">medium</span>
                      <span className="font-mono">{campaign.utmParams.medium}</span>
                    </div>
                    <div>
                      <span className="text-gray-400 block">campaign</span>
                      <span className="font-mono">{campaign.utmParams.campaign}</span>
                    </div>
                    <div>
                      <span className="text-gray-400 block">term</span>
                      <span className="font-mono">{campaign.utmParams.term || '-'}</span>
                    </div>
                    <div>
                      <span className="text-gray-400 block">content</span>
                      <span className="font-mono">{campaign.utmParams.content || '-'}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 p-2 bg-gray-50 rounded text-xs">
                    <Link2 className="w-3 h-3 text-gray-400 flex-shrink-0" />
                    <span className="font-mono text-gray-600 break-all flex-1">{fullUrl}</span>
                    <button
                      onClick={() => handleCopy(fullUrl, campaign.id)}
                      className="text-gray-400 hover:text-gray-600 flex-shrink-0"
                    >
                      {copiedId === campaign.id ? (
                        <Check className="w-4 h-4 text-green-500" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
