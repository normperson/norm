import type { PlatformType, CRMType, UTMParams } from '@/types';

export function getPlatformDisplayName(platform: PlatformType): string {
  const names: Record<PlatformType, string> = {
    google: 'Google Ads',
    meta: 'Meta Ads',
    tiktok: 'TikTok Ads',
  };
  return names[platform];
}

export function getPlatformColor(platform: PlatformType): string {
  const colors: Record<PlatformType, string> = {
    google: 'bg-blue-100 text-blue-800',
    meta: 'bg-indigo-100 text-indigo-800',
    tiktok: 'bg-pink-100 text-pink-800',
  };
  return colors[platform];
}

export function getCRMDisplayName(type: CRMType): string {
  const names: Record<CRMType, string> = {
    hubspot: 'HubSpot',
    salesforce: 'Salesforce',
    custom: 'Custom CRM',
  };
  return names[type];
}

export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    connected: 'bg-green-100 text-green-800',
    disconnected: 'bg-gray-100 text-gray-600',
    error: 'bg-red-100 text-red-800',
    active: 'bg-green-100 text-green-800',
    paused: 'bg-yellow-100 text-yellow-800',
    draft: 'bg-gray-100 text-gray-600',
    completed: 'bg-blue-100 text-blue-800',
  };
  return colors[status] || 'bg-gray-100 text-gray-600';
}

export function getStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    connected: '연결됨',
    disconnected: '연결 해제',
    error: '오류',
    active: '진행 중',
    paused: '일시정지',
    draft: '초안',
    completed: '완료',
  };
  return labels[status] || status;
}

export function formatCurrency(amount: number, currency: string = 'KRW'): string {
  return new Intl.NumberFormat('ko-KR', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatNumber(num: number): string {
  return new Intl.NumberFormat('ko-KR').format(num);
}

export function formatPercent(num: number): string {
  return `${num.toFixed(1)}%`;
}

export function buildUTMUrl(baseUrl: string, params: UTMParams): string {
  const url = new URL(baseUrl);
  url.searchParams.set('utm_source', params.source);
  url.searchParams.set('utm_medium', params.medium);
  url.searchParams.set('utm_campaign', params.campaign);
  if (params.term) url.searchParams.set('utm_term', params.term);
  if (params.content) url.searchParams.set('utm_content', params.content);
  return url.toString();
}

export function formatDate(dateString: string): string {
  return new Intl.DateTimeFormat('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(dateString));
}
