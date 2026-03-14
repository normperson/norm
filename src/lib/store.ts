// In-memory store for demo purposes
// In production, replace with a proper database (PostgreSQL, MongoDB, etc.)

import { v4 as uuidv4 } from 'uuid';
import type {
  PlatformConnection,
  Campaign,
  LandingPage,
  CRMConnection,
  DashboardStats,
} from '@/types';

// --- Platform Connections ---
const platformConnections: PlatformConnection[] = [
  {
    id: uuidv4(),
    platform: 'google',
    name: 'Google Ads - Main Account',
    apiKey: '••••••••••••',
    accountId: '123-456-7890',
    status: 'connected',
    lastSynced: '2026-03-14T09:00:00Z',
    createdAt: '2026-01-15T10:00:00Z',
  },
  {
    id: uuidv4(),
    platform: 'meta',
    name: 'Meta Ads - Marketing',
    apiKey: '••••••••••••',
    accountId: 'act_987654321',
    status: 'connected',
    lastSynced: '2026-03-14T08:30:00Z',
    createdAt: '2026-02-01T14:00:00Z',
  },
  {
    id: uuidv4(),
    platform: 'tiktok',
    name: 'TikTok Ads - Brand',
    apiKey: '••••••••••••',
    accountId: 'tt_ad_555666777',
    status: 'disconnected',
    lastSynced: null,
    createdAt: '2026-03-01T09:00:00Z',
  },
];

// --- Campaigns ---
const campaigns: Campaign[] = [
  {
    id: uuidv4(),
    name: '봄 시즌 프로모션',
    platform: 'google',
    accountId: '123-456-7890',
    campaignGroupId: 'cg_001',
    campaignGroupName: '시즌 캠페인',
    status: 'active',
    creatives: [
      {
        id: uuidv4(),
        name: 'spring_banner_01.jpg',
        type: 'image',
        fileUrl: '/uploads/spring_banner_01.jpg',
        dimensions: '1200x628',
      },
    ],
    utmParams: {
      source: 'google',
      medium: 'cpc',
      campaign: 'spring_2026',
      content: 'banner_v1',
    },
    landingPageId: 'lp_001',
    landingPageUrl: 'https://example.com/spring-sale',
    crmConnectionId: 'crm_001',
    budget: 5000000,
    currency: 'KRW',
    startDate: '2026-03-01',
    endDate: '2026-03-31',
    createdAt: '2026-02-28T10:00:00Z',
    updatedAt: '2026-03-14T09:00:00Z',
    metrics: {
      impressions: 1250000,
      clicks: 37500,
      conversions: 1875,
      spend: 3200000,
      ctr: 3.0,
      cpc: 85,
      cpa: 1707,
      roas: 4.2,
    },
  },
  {
    id: uuidv4(),
    name: '신제품 런칭 캠페인',
    platform: 'meta',
    accountId: 'act_987654321',
    campaignGroupId: 'cg_002',
    campaignGroupName: '제품 런칭',
    status: 'active',
    creatives: [
      {
        id: uuidv4(),
        name: 'product_video_01.mp4',
        type: 'video',
        fileUrl: '/uploads/product_video_01.mp4',
      },
      {
        id: uuidv4(),
        name: 'product_carousel',
        type: 'carousel',
        fileUrl: '/uploads/product_carousel/',
      },
    ],
    utmParams: {
      source: 'facebook',
      medium: 'paid_social',
      campaign: 'new_product_launch',
      content: 'video_carousel',
    },
    landingPageId: 'lp_002',
    landingPageUrl: 'https://example.com/new-product',
    crmConnectionId: 'crm_001',
    budget: 8000000,
    currency: 'KRW',
    startDate: '2026-03-10',
    endDate: '2026-04-10',
    createdAt: '2026-03-09T14:00:00Z',
    updatedAt: '2026-03-14T08:30:00Z',
    metrics: {
      impressions: 890000,
      clicks: 26700,
      conversions: 1068,
      spend: 4500000,
      ctr: 3.0,
      cpc: 169,
      cpa: 4213,
      roas: 3.1,
    },
  },
  {
    id: uuidv4(),
    name: '브랜드 인지도 캠페인',
    platform: 'tiktok',
    accountId: 'tt_ad_555666777',
    campaignGroupId: 'cg_003',
    campaignGroupName: '브랜드 캠페인',
    status: 'paused',
    creatives: [
      {
        id: uuidv4(),
        name: 'brand_short_01.mp4',
        type: 'video',
        fileUrl: '/uploads/brand_short_01.mp4',
      },
    ],
    utmParams: {
      source: 'tiktok',
      medium: 'paid_social',
      campaign: 'brand_awareness_q1',
    },
    landingPageId: 'lp_003',
    landingPageUrl: 'https://example.com/about',
    crmConnectionId: '',
    budget: 3000000,
    currency: 'KRW',
    startDate: '2026-02-01',
    endDate: '2026-03-31',
    createdAt: '2026-01-30T11:00:00Z',
    updatedAt: '2026-03-10T16:00:00Z',
    metrics: {
      impressions: 2100000,
      clicks: 63000,
      conversions: 630,
      spend: 1800000,
      ctr: 3.0,
      cpc: 29,
      cpa: 2857,
      roas: 1.8,
    },
  },
];

// --- Landing Pages ---
const landingPages: LandingPage[] = [
  {
    id: 'lp_001',
    name: '봄 세일 랜딩페이지',
    url: 'https://example.com/spring-sale',
    description: '봄 시즌 프로모션 전용 랜딩페이지',
    createdAt: '2026-02-20T10:00:00Z',
  },
  {
    id: 'lp_002',
    name: '신제품 소개 페이지',
    url: 'https://example.com/new-product',
    description: '신제품 런칭 전용 랜딩페이지',
    createdAt: '2026-03-05T14:00:00Z',
  },
  {
    id: 'lp_003',
    name: '회사 소개 페이지',
    url: 'https://example.com/about',
    description: '회사 및 브랜드 소개',
    createdAt: '2026-01-10T09:00:00Z',
  },
];

// --- CRM Connections ---
const crmConnections: CRMConnection[] = [
  {
    id: 'crm_001',
    type: 'hubspot',
    name: 'HubSpot - Marketing Hub',
    apiKey: '••••••••••••',
    status: 'connected',
    syncEnabled: true,
    lastSynced: '2026-03-14T09:00:00Z',
    createdAt: '2026-01-20T10:00:00Z',
  },
];

// --- Store Access Functions ---
export const store = {
  // Platforms
  getPlatformConnections: () => [...platformConnections],
  getPlatformConnection: (id: string) => platformConnections.find((p) => p.id === id),
  addPlatformConnection: (data: Omit<PlatformConnection, 'id' | 'createdAt'>) => {
    const connection: PlatformConnection = {
      ...data,
      id: uuidv4(),
      createdAt: new Date().toISOString(),
    };
    platformConnections.push(connection);
    return connection;
  },
  updatePlatformConnection: (id: string, data: Partial<PlatformConnection>) => {
    const idx = platformConnections.findIndex((p) => p.id === id);
    if (idx === -1) return null;
    platformConnections[idx] = { ...platformConnections[idx], ...data };
    return platformConnections[idx];
  },
  deletePlatformConnection: (id: string) => {
    const idx = platformConnections.findIndex((p) => p.id === id);
    if (idx === -1) return false;
    platformConnections.splice(idx, 1);
    return true;
  },

  // Campaigns
  getCampaigns: () => [...campaigns],
  getCampaign: (id: string) => campaigns.find((c) => c.id === id),
  addCampaign: (data: Omit<Campaign, 'id' | 'createdAt' | 'updatedAt' | 'metrics'>) => {
    const campaign: Campaign = {
      ...data,
      id: uuidv4(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      metrics: { impressions: 0, clicks: 0, conversions: 0, spend: 0, ctr: 0, cpc: 0, cpa: 0, roas: 0 },
    };
    campaigns.push(campaign);
    return campaign;
  },
  updateCampaign: (id: string, data: Partial<Campaign>) => {
    const idx = campaigns.findIndex((c) => c.id === id);
    if (idx === -1) return null;
    campaigns[idx] = { ...campaigns[idx], ...data, updatedAt: new Date().toISOString() };
    return campaigns[idx];
  },
  deleteCampaign: (id: string) => {
    const idx = campaigns.findIndex((c) => c.id === id);
    if (idx === -1) return false;
    campaigns.splice(idx, 1);
    return true;
  },

  // Landing Pages
  getLandingPages: () => [...landingPages],
  getLandingPage: (id: string) => landingPages.find((l) => l.id === id),
  addLandingPage: (data: Omit<LandingPage, 'id' | 'createdAt'>) => {
    const page: LandingPage = {
      ...data,
      id: `lp_${uuidv4().slice(0, 8)}`,
      createdAt: new Date().toISOString(),
    };
    landingPages.push(page);
    return page;
  },
  deleteLandingPage: (id: string) => {
    const idx = landingPages.findIndex((l) => l.id === id);
    if (idx === -1) return false;
    landingPages.splice(idx, 1);
    return true;
  },

  // CRM
  getCRMConnections: () => [...crmConnections],
  getCRMConnection: (id: string) => crmConnections.find((c) => c.id === id),
  addCRMConnection: (data: Omit<CRMConnection, 'id' | 'createdAt'>) => {
    const connection: CRMConnection = {
      ...data,
      id: `crm_${uuidv4().slice(0, 8)}`,
      createdAt: new Date().toISOString(),
    };
    crmConnections.push(connection);
    return connection;
  },
  updateCRMConnection: (id: string, data: Partial<CRMConnection>) => {
    const idx = crmConnections.findIndex((c) => c.id === id);
    if (idx === -1) return null;
    crmConnections[idx] = { ...crmConnections[idx], ...data };
    return crmConnections[idx];
  },
  deleteCRMConnection: (id: string) => {
    const idx = crmConnections.findIndex((c) => c.id === id);
    if (idx === -1) return false;
    crmConnections.splice(idx, 1);
    return true;
  },

  // Dashboard Stats
  getDashboardStats: (): DashboardStats => {
    const allCampaigns = campaigns;
    const activeCampaigns = allCampaigns.filter((c) => c.status === 'active');

    const totalSpend = allCampaigns.reduce((sum, c) => sum + c.metrics.spend, 0);
    const totalImpressions = allCampaigns.reduce((sum, c) => sum + c.metrics.impressions, 0);
    const totalClicks = allCampaigns.reduce((sum, c) => sum + c.metrics.clicks, 0);
    const totalConversions = allCampaigns.reduce((sum, c) => sum + c.metrics.conversions, 0);

    const platforms: Array<'google' | 'meta' | 'tiktok'> = ['google', 'meta', 'tiktok'];
    const platformBreakdown = platforms.map((platform) => {
      const platformCampaigns = allCampaigns.filter((c) => c.platform === platform);
      return {
        platform,
        campaigns: platformCampaigns.length,
        spend: platformCampaigns.reduce((sum, c) => sum + c.metrics.spend, 0),
        impressions: platformCampaigns.reduce((sum, c) => sum + c.metrics.impressions, 0),
        clicks: platformCampaigns.reduce((sum, c) => sum + c.metrics.clicks, 0),
        conversions: platformCampaigns.reduce((sum, c) => sum + c.metrics.conversions, 0),
      };
    });

    return {
      totalCampaigns: allCampaigns.length,
      activeCampaigns: activeCampaigns.length,
      totalSpend,
      totalImpressions,
      totalClicks,
      totalConversions,
      avgCTR: totalImpressions > 0 ? (totalClicks / totalImpressions) * 100 : 0,
      avgROAS: allCampaigns.length > 0
        ? allCampaigns.reduce((sum, c) => sum + c.metrics.roas, 0) / allCampaigns.length
        : 0,
      platformBreakdown,
    };
  },
};
