import type {
  ChatReplyPayload,
  CreateEnquiryPayload,
  EnquiryItem,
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

export async function parseResponse<T>(response: Response): Promise<T> {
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

export async function notifyServerLogout(): Promise<void> {
  await fetch('/api/auth/logout', { method: 'POST' });
}
