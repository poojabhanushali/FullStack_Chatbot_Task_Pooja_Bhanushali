import { authFetch } from '../lib/firebase.ts';
import { parseResponse } from './api.ts';
import type {
  AccountProfile,
  DashboardStats,
  EnquiryItem,
  EnquiryListParams,
  PaginationMeta,
  UpdateEnquiryPayload,
} from '../types/index.ts';

export async function fetchAuthProfile(): Promise<AccountProfile> {
  const response = await authFetch('/api/auth/me');
  const result = await parseResponse<{ success: true; data: AccountProfile }>(
    response,
  );
  return result.data;
}

export async function completeAdminLogin(): Promise<AccountProfile> {
  const response = await authFetch('/api/auth/login', {
    method: 'POST',
  });
  const result = await parseResponse<{ success: true; data: AccountProfile }>(
    response,
  );
  return result.data;
}

export async function fetchDashboardStats(): Promise<DashboardStats> {
  const response = await authFetch('/api/dashboard/stats');
  const result = await parseResponse<{ success: true; data: DashboardStats }>(
    response,
  );
  return result.data;
}

export async function fetchRecentEnquiries(limit = 6): Promise<EnquiryItem[]> {
  const response = await authFetch(
    `/api/dashboard/recent-enquiries?limit=${encodeURIComponent(String(limit))}`,
  );
  const result = await parseResponse<{ success: true; data: EnquiryItem[] }>(
    response,
  );
  return result.data;
}

export async function fetchEnquiries(
  params: EnquiryListParams,
): Promise<{ items: EnquiryItem[]; pagination: PaginationMeta }> {
  const qs = new URLSearchParams();
  if (params.search) qs.set('search', params.search);
  if (params.userType && params.userType !== 'All') {
    qs.set('userType', params.userType);
  }
  if (params.status && params.status !== 'All') {
    qs.set('status', params.status);
  }
  if (params.source && params.source !== 'All') {
    qs.set('source', params.source);
  }
  if (params.sortBy) qs.set('sortBy', params.sortBy);
  if (params.sortOrder) qs.set('sortOrder', params.sortOrder);
  if (params.page) qs.set('page', String(params.page));
  if (params.limit) qs.set('limit', String(params.limit));

  const query = qs.toString();
  const response = await authFetch(`/api/enquiries${query ? `?${query}` : ''}`);
  const result = await parseResponse<{
    success: true;
    data: EnquiryItem[];
    pagination: PaginationMeta;
  }>(response);
  return { items: result.data, pagination: result.pagination };
}

export async function fetchEnquiryById(id: number): Promise<EnquiryItem> {
  const response = await authFetch(`/api/enquiries/${id}`);
  const result = await parseResponse<{ success: true; data: EnquiryItem }>(
    response,
  );
  return result.data;
}

export async function updateEnquiry(
  id: number,
  payload: UpdateEnquiryPayload,
): Promise<EnquiryItem> {
  const response = await authFetch(`/api/enquiries/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
  const result = await parseResponse<{ success: true; data: EnquiryItem }>(
    response,
  );
  return result.data;
}

export async function deleteEnquiry(
  id: number,
): Promise<{ id: number; referenceCode: string }> {
  const response = await authFetch(`/api/enquiries/${id}`, {
    method: 'DELETE',
  });
  const result = await parseResponse<{
    success: true;
    data: { id: number; referenceCode: string };
  }>(response);
  return result.data;
}
