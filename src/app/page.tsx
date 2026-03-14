'use client';

import { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  TrendingUp,
  MousePointerClick,
  Eye,
  DollarSign,
  Target,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import type { DashboardStats, Campaign } from '@/types';
import {
  formatCurrency,
  formatNumber,
  formatPercent,
  getPlatformDisplayName,
  getPlatformColor,
  getStatusColor,
  getStatusLabel,
} from '@/lib/utils';

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch('/api/dashboard').then((r) => r.json()),
      fetch('/api/campaigns').then((r) => r.json()),
    ]).then(([statsData, campaignsData]) => {
      setStats(statsData);
      setCampaigns(campaignsData);
      setLoading(false);
    });
  }, []);

  if (loading || !stats) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-gray-500">로딩 중...</div>
      </div>
    );
  }

  const kpiCards = [
    {
      title: '총 캠페인',
      value: stats.totalCampaigns.toString(),
      sub: `${stats.activeCampaigns}개 진행 중`,
      icon: LayoutDashboard,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      title: '총 지출',
      value: formatCurrency(stats.totalSpend),
      sub: '이번 달',
      icon: DollarSign,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
    },
    {
      title: '총 노출수',
      value: formatNumber(stats.totalImpressions),
      icon: Eye,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
    },
    {
      title: '총 클릭수',
      value: formatNumber(stats.totalClicks),
      sub: `CTR ${formatPercent(stats.avgCTR)}`,
      icon: MousePointerClick,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
    },
    {
      title: '총 전환수',
      value: formatNumber(stats.totalConversions),
      icon: Target,
      color: 'text-pink-600',
      bgColor: 'bg-pink-50',
    },
    {
      title: '평균 ROAS',
      value: `${stats.avgROAS.toFixed(1)}x`,
      icon: TrendingUp,
      color: 'text-emerald-600',
      bgColor: 'bg-emerald-50',
    },
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">대시보드</h1>
        <p className="text-gray-500 mt-1">광고 캠페인 통합 현황을 한눈에 확인하세요</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {kpiCards.map((card) => (
          <div key={card.title} className="card flex items-start gap-4">
            <div className={`p-3 rounded-lg ${card.bgColor}`}>
              <card.icon className={`w-6 h-6 ${card.color}`} />
            </div>
            <div>
              <p className="text-sm text-gray-500">{card.title}</p>
              <p className="text-2xl font-bold text-gray-900">{card.value}</p>
              {card.sub && (
                <p className="text-xs text-gray-400 mt-1">{card.sub}</p>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Platform Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-8">
        {stats.platformBreakdown.map((pb) => (
          <div key={pb.platform} className="card">
            <div className="flex items-center gap-2 mb-4">
              <span
                className={`px-2 py-1 rounded text-xs font-medium ${getPlatformColor(
                  pb.platform
                )}`}
              >
                {getPlatformDisplayName(pb.platform)}
              </span>
              <span className="text-sm text-gray-500">
                {pb.campaigns}개 캠페인
              </span>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-sm text-gray-500">지출</span>
                <span className="text-sm font-medium">
                  {formatCurrency(pb.spend)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-500">노출</span>
                <span className="text-sm font-medium">
                  {formatNumber(pb.impressions)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-500">클릭</span>
                <span className="text-sm font-medium">
                  {formatNumber(pb.clicks)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-gray-500">전환</span>
                <span className="text-sm font-medium">
                  {formatNumber(pb.conversions)}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Campaigns */}
      <div className="card">
        <h2 className="text-lg font-semibold mb-4">최근 캠페인</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-2 font-medium text-gray-500">캠페인명</th>
                <th className="text-left py-3 px-2 font-medium text-gray-500">플랫폼</th>
                <th className="text-left py-3 px-2 font-medium text-gray-500">상태</th>
                <th className="text-right py-3 px-2 font-medium text-gray-500">지출</th>
                <th className="text-right py-3 px-2 font-medium text-gray-500">클릭</th>
                <th className="text-right py-3 px-2 font-medium text-gray-500">전환</th>
                <th className="text-right py-3 px-2 font-medium text-gray-500">ROAS</th>
              </tr>
            </thead>
            <tbody>
              {campaigns.map((campaign) => (
                <tr key={campaign.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-2 font-medium">{campaign.name}</td>
                  <td className="py-3 px-2">
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${getPlatformColor(campaign.platform)}`}>
                      {getPlatformDisplayName(campaign.platform)}
                    </span>
                  </td>
                  <td className="py-3 px-2">
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${getStatusColor(campaign.status)}`}>
                      {getStatusLabel(campaign.status)}
                    </span>
                  </td>
                  <td className="py-3 px-2 text-right">{formatCurrency(campaign.metrics.spend)}</td>
                  <td className="py-3 px-2 text-right">{formatNumber(campaign.metrics.clicks)}</td>
                  <td className="py-3 px-2 text-right">{formatNumber(campaign.metrics.conversions)}</td>
                  <td className="py-3 px-2 text-right">
                    <span className="flex items-center justify-end gap-1">
                      {campaign.metrics.roas >= 3 ? (
                        <ArrowUpRight className="w-3 h-3 text-green-500" />
                      ) : (
                        <ArrowDownRight className="w-3 h-3 text-red-500" />
                      )}
                      {campaign.metrics.roas.toFixed(1)}x
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
