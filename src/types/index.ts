// Ad Platform Types
export type PlatformType = 'google' | 'meta' | 'tiktok';

export interface PlatformConnection {
  id: string;
  platform: PlatformType;
  name: string;
  apiKey: string;
  accountId: string;
  status: 'connected' | 'disconnected' | 'error';
  lastSynced: string | null;
  createdAt: string;
}

// Campaign Types
export type CampaignStatus = 'draft' | 'active' | 'paused' | 'completed';

export interface Creative {
  id: string;
  name: string;
  type: 'image' | 'video' | 'carousel' | 'text';
  fileUrl: string;
  thumbnail?: string;
  dimensions?: string;
  fileSize?: number;
}

export interface Campaign {
  id: string;
  name: string;
  platform: PlatformType;
  accountId: string;
  campaignGroupId: string;
  campaignGroupName: string;
  status: CampaignStatus;
  creatives: Creative[];
  utmParams: UTMParams;
  landingPageId: string;
  landingPageUrl: string;
  crmConnectionId: string;
  budget: number;
  currency: string;
  startDate: string;
  endDate?: string;
  createdAt: string;
  updatedAt: string;
  metrics: CampaignMetrics;
}

export interface CampaignMetrics {
  impressions: number;
  clicks: number;
  conversions: number;
  spend: number;
  ctr: number;
  cpc: number;
  cpa: number;
  roas: number;
}

// UTM Types
export interface UTMParams {
  source: string;
  medium: string;
  campaign: string;
  term?: string;
  content?: string;
}

// Landing Page Types
export interface LandingPage {
  id: string;
  name: string;
  url: string;
  description?: string;
  createdAt: string;
}

// CRM Types
export type CRMType = 'hubspot' | 'salesforce' | 'custom';

export interface CRMConnection {
  id: string;
  type: CRMType;
  name: string;
  apiKey: string;
  apiEndpoint?: string;
  status: 'connected' | 'disconnected' | 'error';
  syncEnabled: boolean;
  lastSynced: string | null;
  createdAt: string;
}

// Dashboard Types
export interface DashboardStats {
  totalCampaigns: number;
  activeCampaigns: number;
  totalSpend: number;
  totalImpressions: number;
  totalClicks: number;
  totalConversions: number;
  avgCTR: number;
  avgROAS: number;
  platformBreakdown: PlatformBreakdown[];
}

export interface PlatformBreakdown {
  platform: PlatformType;
  campaigns: number;
  spend: number;
  impressions: number;
  clicks: number;
  conversions: number;
}
