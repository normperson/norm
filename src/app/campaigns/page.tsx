'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Plus, Search, Filter } from 'lucide-react';
import type { Campaign, PlatformType, CampaignStatus } from '@/types';
import {
  getPlatformDisplayName,
  getPlatformColor,
  getStatusColor,
  getStatusLabel,
  formatCurrency,
  formatNumber,
} from '@/lib/utils';

export default function CampaignsPage() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterPlatform, setFilterPlatform] = useState<PlatformType | ''>('');
  const [filterStatus, setFilterStatus] = useState<CampaignStatus | ''>('');

  useEffect(() => {
    fetch('/api/campaigns')
      .then((r) => r.json())
      .then((data) => {
        setCampaigns(data);
        setLoading(false);
      });
  }, []);

  const filtered = campaigns.filter((c) => {
    if (search && !c.name.toLowerCase().includes(search.toLowerCase())) return false;
    if (filterPlatform && c.platform !== filterPlatform) return false;
    if (filterStatus && c.status !== filterStatus) return false;
    return true;
  });

  const handleStatusChange = async (id: string, status: CampaignStatus) => {
    await fetch('/api/campaigns', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    });
    setCampaigns((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status } : c))
    );
  };

  const handleDelete = async (id: string) => {
    if (!confirm('이 캠페인을 삭제하시겠습니까?')) return;
    await fetch(`/api/campaigns?id=${id}`, { method: 'DELETE' });
    setCampaigns((prev) => prev.filter((c) => c.id !== id));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">로딩 중...</div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">캠페인 관리</h1>
          <p className="text-gray-500 mt-1">
            소재 업로드 및 캠페인을 관리합니다
          </p>
        </div>
        <Link href="/campaigns/new" className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" />
          새 캠페인 만들기
        </Link>
      </div>

      {/* Filters */}
      <div className="card mb-6">
        <div className="flex flex-wrap gap-4">
          <div className="flex-1 min-w-[200px]">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="캠페인 검색..."
                className="input-field pl-10"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
          <select
            className="select-field w-auto"
            value={filterPlatform}
            onChange={(e) => setFilterPlatform(e.target.value as PlatformType | '')}
          >
            <option value="">모든 플랫폼</option>
            <option value="google">Google Ads</option>
            <option value="meta">Meta Ads</option>
            <option value="tiktok">TikTok Ads</option>
          </select>
          <select
            className="select-field w-auto"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as CampaignStatus | '')}
          >
            <option value="">모든 상태</option>
            <option value="active">진행 중</option>
            <option value="paused">일시정지</option>
            <option value="draft">초안</option>
            <option value="completed">완료</option>
          </select>
        </div>
      </div>

      {/* Campaign List */}
      <div className="space-y-4">
        {filtered.map((campaign) => (
          <div key={campaign.id} className="card hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <span
                    className={`px-2 py-0.5 rounded text-xs font-medium ${getPlatformColor(
                      campaign.platform
                    )}`}
                  >
                    {getPlatformDisplayName(campaign.platform)}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded text-xs font-medium ${getStatusColor(
                      campaign.status
                    )}`}
                  >
                    {getStatusLabel(campaign.status)}
                  </span>
                  <span className="text-xs text-gray-400">
                    {campaign.campaignGroupName}
                  </span>
                </div>
                <Link
                  href={`/campaigns/${campaign.id}`}
                  className="text-lg font-semibold text-gray-900 hover:text-primary-600"
                >
                  {campaign.name}
                </Link>
                <div className="flex flex-wrap gap-4 mt-3 text-sm text-gray-500">
                  <span>소재 {campaign.creatives.length}개</span>
                  <span>예산 {formatCurrency(campaign.budget, campaign.currency)}</span>
                  <span>
                    {campaign.startDate} ~ {campaign.endDate || '진행 중'}
                  </span>
                </div>
              </div>

              <div className="text-right space-y-1">
                <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-sm">
                  <div className="text-gray-500">지출</div>
                  <div className="font-medium">{formatCurrency(campaign.metrics.spend)}</div>
                  <div className="text-gray-500">클릭</div>
                  <div className="font-medium">{formatNumber(campaign.metrics.clicks)}</div>
                  <div className="text-gray-500">전환</div>
                  <div className="font-medium">{formatNumber(campaign.metrics.conversions)}</div>
                  <div className="text-gray-500">ROAS</div>
                  <div className="font-medium">{campaign.metrics.roas.toFixed(1)}x</div>
                </div>
              </div>
            </div>

            <div className="flex gap-2 mt-4 pt-4 border-t border-gray-100">
              {campaign.status === 'active' && (
                <button
                  onClick={() => handleStatusChange(campaign.id, 'paused')}
                  className="btn-secondary text-sm"
                >
                  일시정지
                </button>
              )}
              {campaign.status === 'paused' && (
                <button
                  onClick={() => handleStatusChange(campaign.id, 'active')}
                  className="btn-primary text-sm"
                >
                  재개
                </button>
              )}
              {campaign.status === 'draft' && (
                <button
                  onClick={() => handleStatusChange(campaign.id, 'active')}
                  className="btn-primary text-sm"
                >
                  시작
                </button>
              )}
              <Link href={`/campaigns/${campaign.id}`} className="btn-secondary text-sm">
                상세보기
              </Link>
              <button
                onClick={() => handleDelete(campaign.id)}
                className="btn-danger text-sm ml-auto"
              >
                삭제
              </button>
            </div>
          </div>
        ))}

        {filtered.length === 0 && (
          <div className="card text-center py-12">
            <Filter className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-500">캠페인이 없습니다</h3>
            <p className="text-gray-400 mt-1">새 캠페인을 만들어 시작하세요</p>
          </div>
        )}
      </div>
    </div>
  );
}
