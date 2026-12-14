import type {
  CommandLog,
  CommandType,
  CreateLoanResponse,
  CreditLedgerEntry,
  DashboardResponse,
  LoanRecord,
  RetailerProfile,
} from '../types/api';

export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000').replace(/\/$/, '');

const TOKEN_KEY = 'emi_locker_retailer_jwt';

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string | null): void {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

export function resolveAssetUrl(path?: string | null): string | null {
  if (!path) return null;
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  return `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers = new Headers(options.headers);

  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (res.status === 401) {
    setStoredToken(null);
    if (window.location.pathname !== '/login') {
      window.location.href = '/login';
    }
    throw new Error('Session expired. Please log in again.');
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = data.error || `Request failed (${res.status})`;
    const detail = data.currentDpd !== undefined ? ` (Current DPD: ${data.currentDpd} days)` : '';
    throw new Error(`${msg}${detail}`);
  }
  return data as T;
}

export const api = {
  login(phone: string, password: string) {
    return request<{ token: string; retailer: RetailerProfile }>('/api/v1/auth/login', {
      method: 'POST',
      body: JSON.stringify({ phone, password }),
    });
  },

  getDashboard() {
    return request<DashboardResponse>('/api/v1/auth/dashboard');
  },

  getLedger() {
    return request<{ ledger: CreditLedgerEntry[] }>('/api/v1/auth/ledger');
  },

  rechargeKeys(keysToAdd: number) {
    return request<{ keyBalance: number }>('/api/v1/auth/keys/recharge', {
      method: 'POST',
      body: JSON.stringify({ keysToAdd }),
    });
  },

  createLoan(formData: FormData) {
    return request<CreateLoanResponse>('/api/v1/loans', {
      method: 'POST',
      body: formData,
    });
  },

  listLoans(params?: { q?: string; status?: string }) {
    const qs = new URLSearchParams();
    if (params?.q) qs.set('q', params.q);
    if (params?.status) qs.set('status', params.status);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return request<{ loans: LoanRecord[] }>(`/api/v1/loans${suffix}`);
  },

  getLoanDetails(loanId: string) {
    return request<{ loan: LoanRecord }>(`/api/v1/loans/${loanId}`);
  },

  toggleAutoLock(loanId: string, autoLockEnabled: boolean) {
    return request<{ device: { id: string; autoLockEnabled: boolean } }>(
      `/api/v1/loans/${loanId}/auto-lock`,
      {
        method: 'PATCH',
        body: JSON.stringify({ autoLockEnabled }),
      }
    );
  },

  recordPayment(loanId: string, emisPaidNow: number, paymentReference?: string) {
    return request<{
      paidEmis: number;
      emiCount: number;
      status: string;
      nextDueDate: string;
      autoCommand?: CommandLog | null;
    }>(`/api/v1/loans/${loanId}/payments`, {
      method: 'POST',
      body: JSON.stringify({
        emisPaidNow,
        ...(paymentReference ? { paymentReference } : {}),
      }),
    });
  },

  async downloadAgreementPdf(loanId: string, activationCode: string) {
    const token = getStoredToken();
    const res = await fetch(`${API_BASE_URL}/api/v1/loans/${loanId}/agreement`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!res.ok) throw new Error('Failed to download agreement PDF');
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Agreement-${activationCode}.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  },

  issueCommand(deviceId: string, commandType: CommandType, payload?: Record<string, unknown>) {
    return request<{ message: string; command: CommandLog }>(
      `/api/v1/devices/${deviceId}/commands`,
      {
        method: 'POST',
        body: JSON.stringify({ commandType, payload }),
      }
    );
  },

  listCommands(deviceId: string) {
    return request<{ commands: CommandLog[] }>(`/api/v1/devices/${deviceId}/commands`);
  },
};
