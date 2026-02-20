const BASE = '/api';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json() as Promise<T>;
}

export interface EmailRow {
  id: number;
  category: string;
  name: string | null;
  email: string | null;
  phone: string | null;
  message: string | null;
  date: string | null;
  date_raw: string | null;
  raw_fields: string | null;
  spam_result: string | null;
  extraction: string | null;
  draft_response: string | null;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface EmailsResponse {
  emails: EmailRow[];
  total: number;
}

export interface Stats {
  total: number;
  byCategory: Record<string, number>;
  byStatus: Record<string, number>;
  spamRate: number;
}

export interface BatchResult {
  processed: number;
  spam?: number;
  clean?: number;
  uncertain?: number;
  errors: number;
}

export const api = {
  getEmails: (params: Record<string, string> = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request<EmailsResponse>(`/emails?${qs}`);
  },
  getEmail: (id: number) => request<EmailRow>(`/emails/${id}`),
  analyzeSpam: (id: number) => request<EmailRow>(`/emails/${id}/analyze-spam`, { method: 'POST' }),
  extract: (id: number) => request<EmailRow>(`/emails/${id}/extract`, { method: 'POST' }),
  respond: (id: number, type: string, shortInput?: string) =>
    request<EmailRow>(`/emails/${id}/respond`, {
      method: 'POST',
      body: JSON.stringify({ type, shortInput }),
    }),
  batchAnalyzeSpam: (category?: string) =>
    request<BatchResult>('/batch/analyze-spam', {
      method: 'POST',
      body: JSON.stringify({ category }),
    }),
  batchExtract: () => request<BatchResult>('/batch/extract', { method: 'POST' }),
  getStats: () => request<Stats>('/stats'),
};
