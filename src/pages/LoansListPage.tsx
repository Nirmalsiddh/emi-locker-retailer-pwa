import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Search, Plus, ChevronRight, Smartphone } from 'lucide-react';
import { api, resolveAssetUrl } from '../api/client';
import { StatusBadge } from '../components/StatusBadge';
import type { LoanRecord } from '../types/api';

const FILTERS = [
  { key: '', label: 'All' },
  { key: 'LOCKED', label: 'Locked' },
  { key: 'RESTRICTED_STAGE_1', label: 'Stage 1' },
  { key: 'UNLOCKED', label: 'Unlocked' },
  { key: 'PENDING_ENROLLMENT', label: 'Inactive' },
  { key: 'UNINSTALLED', label: 'Released' },
];

export function LoansListPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialStatus = searchParams.get('status') || '';

  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState(initialStatus);
  const [loans, setLoans] = useState<LoanRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchLoans = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.listLoans({
        q: query.trim() || undefined,
        status: statusFilter || undefined,
      });
      setLoans(res.loans);
    } finally {
      setLoading(false);
    }
  }, [query, statusFilter]);

  useEffect(() => {
    const timer = setTimeout(fetchLoans, 200);
    return () => clearTimeout(timer);
  }, [fetchLoans]);

  const selectFilter = (key: string) => {
    setStatusFilter(key);
    if (key) {
      setSearchParams({ status: key });
    } else {
      setSearchParams({});
    }
  };

  return (
    <div className="mobile-shell pb-10">
      <header className="sticky top-0 z-20 flex items-center justify-between bg-brand-500 px-4 py-3.5 text-white shadow">
        <div className="flex items-center gap-2">
          <button onClick={() => navigate('/')} className="rounded-lg p-1.5 hover:bg-white/15">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="text-base font-bold">Customer List</h1>
        </div>
        <Link
          to="/loans/new"
          className="flex items-center gap-1 rounded-lg bg-white/20 px-2.5 py-1.5 text-xs font-bold"
        >
          <Plus className="h-4 w-4" /> Add
        </Link>
      </header>

      <div className="space-y-3 px-4 pt-4">
        {/* Search Input */}
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, mobile, code, or IMEI..."
            className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm focus:border-brand-500 focus:outline-none"
          />
        </div>

        {/* Status Filter Pills */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              onClick={() => selectFilter(f.key)}
              className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                statusFilter === f.key
                  ? 'bg-brand-500 text-white shadow-sm'
                  : 'bg-white text-slate-600 border border-slate-200'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Loans List */}
        {loading ? (
          <div className="py-12 text-center text-sm text-slate-500">Loading devices...</div>
        ) : loans.length === 0 ? (
          <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
            <Smartphone className="mx-auto h-10 w-10 text-slate-300" />
            <p className="mt-2 text-sm font-semibold text-slate-700">No customers found</p>
            <p className="mt-1 text-xs text-slate-500">Create a new Android locker to generate a 6-tap QR.</p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {loans.map((loan) => {
              const photo = resolveAssetUrl(loan.photoUrl);
              const syncing =
                loan.device && loan.device.desiredStatus !== loan.device.actualStatus;
              return (
                <Link
                  key={loan.id}
                  to={`/loans/${loan.id}`}
                  className="flex items-center gap-3 rounded-2xl bg-white p-3.5 shadow-sm transition active:scale-[0.99]"
                >
                  {photo ? (
                    <img
                      src={photo}
                      alt={loan.customerName}
                      className="h-12 w-12 rounded-full object-cover ring-2 ring-slate-100"
                    />
                  ) : (
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-100 font-bold text-brand-700">
                      {loan.customerName.slice(0, 1).toUpperCase()}
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-bold text-slate-900">
                        {loan.customerName}
                      </p>
                      <StatusBadge status={loan.device?.actualStatus} />
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {loan.device?.deviceModel || 'Pending enrollment'} • {loan.mobile}
                    </p>
                    <div className="mt-1 flex items-center gap-2 text-[11px] font-mono text-slate-400">
                      <span>{loan.activationCode}</span>
                      <span>•</span>
                      <span>{loan.device?.imei1}</span>
                      {syncing && (
                        <span className="font-sans font-bold text-amber-600">• Syncing...</span>
                      )}
                    </div>
                  </div>

                  <ChevronRight className="h-4 w-4 text-slate-400" />
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
