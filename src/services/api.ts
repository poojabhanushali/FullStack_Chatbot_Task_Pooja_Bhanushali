import { authFetch } from '../lib/firebase.ts';
import type {
  AccountProfile,
  ChatReplyPayload,
  CreateEnquiryPayload,
  DashboardStats,
  EnquiryItem,
  EnquiryListParams,
  PaginationMeta,
  UpdateEnquiryPayload,
} from '../types/index.ts';

export class ApiError extends Error {
  status: number;
  fieldErrors?: Record<string, string[] | undefined>;

  constructor(
    message: string,
    status: number,
    fieldErrors?: Record<string, string[] | undefined>,
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

async function parseResponse<T>(response: Response): Promise<T> {
  let payload: Record<string, unknown> | null = null;
  try {
    payload = (await response.json()) as Record<string, unknown>;
  } catch {
    throw new ApiError(
      'Received an unexpected response from the server.',
      response.status,
    );
  }

  if (!response.ok || payload?.success === false) {
    const message =
      typeof payload?.error === 'string'
        ? payload.error
        : 'Request failed. Please try again.';
    const fieldErrors = payload?.fieldErrors as
      | Record<string, string[] | undefined>
      | undefined;
    throw new ApiError(message, response.status, fieldErrors);
  }

  return payload as T;
}

export async function submitEnquiry(
  input: CreateEnquiryPayload,
): Promise<EnquiryItem> {
  const response = await fetch('/api/enquiries', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  const result = await parseResponse<{ success: true; data: EnquiryItem }>(
    response,
  );
  return result.data;
}

export async function sendChatMessage(
  sessionKey: string,
  message: string,
): Promise<ChatReplyPayload> {
  const response = await fetch('/api/chat/message', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sessionKey, message }),
  });
  const result = await parseResponse<{ success: true; data: ChatReplyPayload }>(
    response,
  );
  return result.data;
}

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

export async function notifyServerLogout(): Promise<void> {
  await fetch('/api/auth/logout', { method: 'POST' });
}

export async function fetchDashboardStats(): Promise<DashboardStats> {
  const response = await authFetch('/api/dashboard/stats');
  const result = await parseResponse<{ success: true; data: DashboardStats }>(
    response,
  );
  return result.data;
}

export async function fetchRecentEnquiries(
  limit = 6,
): Promise<EnquiryItem[]> {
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

export async function deleteEnquiry(id: number): Promise<{ id: number; referenceCode: string }> {
  const response = await authFetch(`/api/enquiries/${id}`, {
    method: 'DELETE',
  });
  const result = await parseResponse<{
    success: true;
    data: { id: number; referenceCode: string };
  }>(response);
  return result.data;
}
