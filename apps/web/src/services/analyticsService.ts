import { api } from '@/lib/api';

export interface OverviewTotals {
  scans: number;
  uniqueScans: number;
  today: number;
  last7Days: number;
  last30Days: number;
}

export interface SeriesPoint {
  date: string;
  scans: number;
  uniques: number;
}

export interface RecentScan {
  id: string;
  qrId: string;
  qrName: string;
  city: string | null;
  country: string | null;
  device: string | null;
  at: string;
}

export interface AnalyticsOverview {
  totals: OverviewTotals;
  series: SeriesPoint[];
  topCountries: { code: string | null; name: string | null; scans: number; share: number }[];
  countriesReached: number;
  devices: { type: string | null; scans: number }[];
  operatingSystems: { os: string | null; scans: number }[];
  topCities: { city: string | null; country: string | null; scans: number }[];
  recentScans: RecentScan[];
}

export interface AnalyticsQuery {
  from?: string;
  to?: string;
  qrId?: string;
}

export async function getOverview(query: AnalyticsQuery = {}): Promise<AnalyticsOverview> {
  return api<AnalyticsOverview>('/api/v1/analytics/overview', { query: { ...query } });
}

export interface QrAnalytics {
  qr: { id: string; name: string; scans: number; uniqueScans: number };
  series: SeriesPoint[];
  recentScans: {
    ts: string;
    country: string | null;
    countryName: string | null;
    city: string | null;
    deviceType: string | null;
    os: string | null;
    browser: string | null;
  }[];
  topCities: { city: string | null; country: string | null; scans: number }[];
  operatingSystems: { os: string | null; scans: number }[];
}

export async function getQrAnalytics(id: string, query: AnalyticsQuery = {}): Promise<QrAnalytics> {
  return api<QrAnalytics>(`/api/v1/analytics/qr/${id}`, { query: { ...query } });
}
