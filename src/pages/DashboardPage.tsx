import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  LogOut,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Users,
  PlusCircle,
  Wallet,
  KeyRound,
} from 'lucide-react';
import { api, setStoredToken } from '../api/client';
import { InstallPwaBanner } from '../components/InstallPwaBanner';
import type { DashboardResponse } from '../types/api';

export function DashboardPage() {
  const navigate = useNavigate();
  const [data, setData] = useState<DashboardResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [recharging, setRecharging] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getDashboard();
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleLogout = () => {
    setStoredToken(null);
    navigate('/login', { replace: true });
  };

  const handleDemoRecharge = async () => {
    setRecharging(true);
    try {
      await api.rechargeKeys(10);
      await load();
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Recharge failed');
    } finally {
      setRecharging(false);
    }
  };

  return (
    <div className="mobile-shell pb-8">
      {/* Top Bar */}
      <header className="sticky top-0 z-20 flex items-center justify-between bg-brand-500 px-4 py-3.5 text-white shadow">
        <button
          onClick={handleLogout}
          className="rounded-lg p-2 hover:bg-white/15"
          title="Sign Out"
          aria-label="Sign Out"
        >
          <LogOut className="h-5 w-5" />
        </button>
        <div className="text-center">
          <p className="text-[11px] uppercase tracking-widest text-brand-100">Android Tier-1 Portal</p>
          <h1 className="text-base font-extrabold">{data?.retailer.shopName || 'Retailer Portal'}</h1>
        </div>
        <button
          onClick={load}
          disabled={loading}
          className="rounded-lg p-2 hover:bg-white/15"
          title="Refresh"
          aria-label="Refresh"
        >
          <RefreshCw className={`h-5 w-5 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </header>

      <InstallPwaBanner />

      <main className="space-y-5 px-4 pt-4">
        {error && (
          <div className="rounded-xl bg-rose-50 p-3 text-xs font-medium text-rose-700">{error}</div>
        )}

        {/* Brand Hero & Key Balance Banner (Matches Reference Screen) */}
        <section className="rounded-2xl bg-white p-5 text-center shadow-sm">
          <div className="mx-auto mb-2.5 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-teal-500 text-white shadow-md">
            <ShieldCheck className="h-9 w-9" />
          </div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Welcome</p>
          <h2 className="text-xl font-black text-slate-900">
            {data?.retailer.shopName || 'Loading...'}
          </h2>

          <div className="mt-4 flex items-center justify-between rounded-xl bg-gradient-to-r from-sky-500 to-brand-500 px-4 py-3 text-white shadow">
            <div className="flex items-center gap-2">
              <KeyRound className="h-5 w-5" />
              <span className="text-sm font-bold tracking-wide">
                TOTAL KEYS : {data?.retailer.keyBalance ?? 0}
              </span>
            </div>
            <button
              onClick={handleDemoRecharge}
              disabled={recharging}
              className="rounded-lg bg-white/20 px-2.5 py-1 text-xs font-bold hover:bg-white/30 disabled:opacity-50"
            >
              {recharging ? '...' : '+10 Keys'}
            </button>
          </div>
        </section>

        {/* 4 Status Count Cards (Matches Reference Screen) */}
        <section className="grid grid-cols-4 gap-2.5">
          <Link
            to="/loans?status=LOCKED"
            className="overflow-hidden rounded-xl border-2 border-rose-300 bg-white text-center shadow-sm transition active:scale-95"
          >
            <div className="py-2.5 text-2xl font-black text-slate-900">
              {data?.counts.lock ?? 0}
            </div>
            <div className="bg-rose-500 py-1 text-[11px] font-bold text-white">Lock</div>
          </Link>

          <Link
            to="/loans?status=UNLOCKED"
            className="overflow-hidden rounded-xl border-2 border-blue-400 bg-white text-center shadow-sm transition active:scale-95"
          >
            <div className="py-2.5 text-2xl font-black text-slate-900">
              {data?.counts.unlock ?? 0}
            </div>
            <div className="bg-blue-600 py-1 text-[11px] font-bold text-white">Unlock</div>
          </Link>

          <Link
            to="/loans?status=PENDING_ENROLLMENT"
            className="overflow-hidden rounded-xl border-2 border-emerald-400 bg-white text-center shadow-sm transition active:scale-95"
          >
            <div className="py-2.5 text-2xl font-black text-slate-900">
              {data?.counts.inactive ?? 0}
            </div>
            <div className="bg-emerald-600 py-1 text-[11px] font-bold text-white">Inactive</div>
          </Link>

          <Link
            to="/loans?status=UNINSTALLED"
            className="overflow-hidden rounded-xl border-2 border-pink-300 bg-white text-center shadow-sm transition active:scale-95"
          >
            <div className="py-2.5 text-2xl font-black text-slate-900">
              {data?.counts.uninstall ?? 0}
            </div>
            <div className="bg-pink-600 py-1 text-[11px] font-bold text-white">Released</div>
          </Link>
        </section>

        {/* Primary Android Locker Module (Teal Panel inspired by Reference Screen) */}
        <section className="rounded-2xl bg-teal-600 p-4 text-white shadow-md">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="border-l-4 border-white pl-2 text-xs font-extrabold uppercase tracking-wider">
              Android Device Locker (6-Tap QR)
            </h3>
            <span className="rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-bold">
              RBI Ready
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Link
              to="/loans/new"
              className="flex flex-col items-center justify-center gap-2 rounded-xl bg-white p-5 text-slate-900 shadow transition active:scale-95"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-500">
                <PlusCircle className="h-7 w-7" />
              </div>
              <span className="text-center text-sm font-bold">New Customer</span>
              <span className="text-[11px] text-slate-500">Enroll & Generate QR</span>
            </Link>

            <Link
              to="/loans"
              className="flex flex-col items-center justify-center gap-2 rounded-xl bg-white p-5 text-slate-900 shadow transition active:scale-95"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
                <Users className="h-7 w-7" />
              </div>
              <span className="text-center text-sm font-bold">Customer List</span>
              <span className="text-[11px] text-slate-500">Search & Control</span>
            </Link>
          </div>
        </section>

        {/* Secondary Shortcuts */}
        <section className="grid grid-cols-2 gap-3">
          <Link
            to="/ledger"
            className="flex items-center gap-3 rounded-xl bg-white p-3.5 shadow-sm transition active:scale-95"
          >
            <Wallet className="h-5 w-5 text-brand-500" />
            <div>
              <p className="text-xs font-bold text-slate-900">Key Ledger</p>
              <p className="text-[11px] text-slate-500">Credit history</p>
            </div>
          </Link>

          <div className="flex items-center gap-3 rounded-xl bg-white p-3.5 shadow-sm">
            <Smartphone className="h-5 w-5 text-emerald-600" />
            <div>
              <p className="text-xs font-bold text-slate-900">Android 9–15+</p>
              <p className="text-[11px] text-slate-500">New / Reset Phones</p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
