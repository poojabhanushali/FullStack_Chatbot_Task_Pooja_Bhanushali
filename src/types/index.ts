export type EnquiryUserType = 'Student' | 'Customer' | 'Other';
export type EnquirySource = 'Website' | 'Chatbot' | 'Contact Form';
export type EnquiryStatus = 'New' | 'Contacted' | 'In Progress' | 'Closed';

export interface EnquiryItem {
  id: number;
  referenceCode: string;
  fullName: string;
  email: string;
  phone: string;
  userType: EnquiryUserType;
  interest: string;
  subject: string | null;
  message: string;
  source: EnquirySource;
  status: EnquiryStatus;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateEnquiryPayload {
  fullName: string;
  email: string;
  phone: string;
  userType: EnquiryUserType;
  interest: string;
  subject?: string;
  message: string;
  source: EnquirySource;
  chatSessionKey?: string;
}

export interface UpdateEnquiryPayload {
  fullName?: string;
  email?: string;
  phone?: string;
  userType?: EnquiryUserType;
  interest?: string;
  subject?: string | null;
  message?: string;
  source?: EnquirySource;
  status?: EnquiryStatus;
  notes?: string | null;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface DashboardStats {
  total: number;
  newCount: number;
  contactedCount: number;
  inProgressCount: number;
  closedCount: number;
  byUserType: Record<string, number>;
  bySource: Record<string, number>;
}

export interface AccountProfile {
  id: number;
  uid: string;
  email: string;
  displayName: string | null;
  role: string;
  isAdmin: boolean;
}

export interface QuickReplyItem {
  id: string;
  label: string;
  prompt: string;
}

export interface ChatReplyPayload {
  intent: string;
  reply: string;
  suggestEnquiry: boolean;
  defaultUserType?: EnquiryUserType;
  defaultInterest?: string;
  quickReplies: QuickReplyItem[];
}

export interface EnquiryListParams {
  search?: string;
  userType?: string;
  status?: string;
  source?: string;
  sortBy?: 'createdAt' | 'updatedAt' | 'fullName' | 'status';
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}
