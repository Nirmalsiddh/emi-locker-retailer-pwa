import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowDownLeft, ArrowUpRight } from 'lucide-react';
import { api } from '../api/client';
import type { CreditLedgerEntry } from '../types/api';

export function LedgerPage() {
  const navigate = useNavigate();
  const [entries, setEntries] = useState<CreditLedgerEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getLedger()
      .then((res) => setEntries(res.ledger))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mobile-shell pb-10">
      <header className="sticky top-0 z-20 flex items-center gap-3 bg-brand-500 px-4 py-3.5 text-white shadow">
        <button onClick={() => navigate('/')} className="rounded-lg p-1.5 hover:bg-white/15">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="text-base font-bold">Activation Key Ledger</h1>
      </header>

      <main className="space-y-2.5 px-4 pt-4">
        {loading ? (
          <p className="py-10 text-center text-sm text-slate-500">Loading ledger...</p>
        ) : entries.length === 0 ? (
          <p className="py-10 text-center text-sm text-slate-500">No key transactions yet.</p>
        ) : (
          entries.map((item) => {
            const isCredit = item.changeAmount > 0;
            return (
              <div
                key={item.id}
                className="flex items-center justify-between rounded-xl bg-white p-3.5 shadow-sm"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-full ${
                      isCredit ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                    }`}
                  >
                    {isCredit ? <ArrowDownLeft className="h-4 w-4" /> : <ArrowUpRight className="h-4 w-4" />}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-slate-800">{item.reason}</p>
                    <p className="text-[11px] text-slate-400">
                      {new Date(item.createdAt).toLocaleString('en-IN')}
                    </p>
                  </div>
                </div>
                <span
                  className={`font-mono text-sm font-black ${
                    isCredit ? 'text-emerald-600' : 'text-rose-600'
                  }`}
                >
                  {isCredit ? `+${item.changeAmount}` : item.changeAmount}
                </span>
              </div>
            );
          })
        )}
      </main>
    </div>
  );
}
