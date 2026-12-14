import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  RefreshCw,
  Copy,
  Check,
  Download,
  IndianRupee,
  Bell,
  EyeOff,
  Eye,
  Image as ImageIcon,
  ImageOff,
  CameraOff,
  Camera,
  RotateCcw,
  Lock,
  Unlock,
  Trash2,
  ShieldAlert,
  Phone,
  Clock,
} from 'lucide-react';
import { api, resolveAssetUrl } from '../api/client';
import { StatusBadge } from '../components/StatusBadge';
import type { CommandLog, CommandType, LoanRecord } from '../types/api';

function formatDateTime(iso?: string | null): string {
  if (!iso) return 'Never';
  return new Date(iso).toLocaleString('en-IN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function LoanDetailPage() {
  const { loanId } = useParams<{ loanId: string }>();
  const navigate = useNavigate();

  const [loan, setLoan] = useState<LoanRecord | null>(null);
  const [commands, setCommands] = useState<CommandLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyCmd, setBusyCmd] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  // Payment Modal State
  const [showPayModal, setShowPayModal] = useState(false);
  const [emisPaidNow, setEmisPaidNow] = useState('1');
  const [payRef, setPayRef] = useState('');

  // Confirm Critical Command Modal
  const [confirmCmd, setConfirmCmd] = useState<{
    type: CommandType;
    title: string;
    description: string;
  } | null>(null);

  const loadAll = useCallback(async () => {
    if (!loanId) return;
    setLoading(true);
    try {
      const res = await api.getLoanDetails(loanId);
      setLoan(res.loan);
      if (res.loan.device?.id) {
        const cmdRes = await api.listCommands(res.loan.device.id);
        setCommands(cmdRes.commands);
      }
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Failed to load device details',
      });
    } finally {
      setLoading(false);
    }
  }, [loanId]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const copyText = async (field: string, value: string) => {
    await navigator.clipboard.writeText(value);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 1500);
  };

  const runCommand = async (type: CommandType, payload?: Record<string, unknown>) => {
    if (!loan?.device?.id) return;
    setBusyCmd(type);
    setFeedback(null);
    try {
      const res = await api.issueCommand(loan.device.id, type, payload);
      setFeedback({
        type: 'ok',
        text: `${res.message} (Delivery: ${res.command.deliveryStatus})`,
      });
      await loadAll();
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : `Command ${type} failed`,
      });
    } finally {
      setBusyCmd(null);
      setConfirmCmd(null);
    }
  };

  const handleToggleAutoLock = async () => {
    if (!loan?.device) return;
    try {
      await api.toggleAutoLock(loan.id, !loan.device.autoLockEnabled);
      await loadAll();
    } catch (err) {
      setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Toggle failed' });
    }
  };

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loan) return;
    setBusyCmd('PAYMENT');
    try {
      const res = await api.recordPayment(loan.id, Number(emisPaidNow), payRef.trim() || undefined);
      setShowPayModal(false);
      setPayRef('');
      setFeedback({
        type: 'ok',
        text: `EMI payment recorded (${res.paidEmis}/${res.emiCount}).${
          res.autoCommand ? ` Auto-command dispatched: ${res.autoCommand.commandType}` : ''
        }`,
      });
      await loadAll();
    } catch (err) {
      setFeedback({ type: 'err', text: err instanceof Error ? err.message : 'Payment failed' });
    } finally {
      setBusyCmd(null);
    }
  };

  if (loading && !loan) {
    return (
      <div className="mobile-shell flex items-center justify-center p-10 text-sm text-slate-500">
        Loading Android details...
      </div>
    );
  }

  if (!loan || !loan.device) {
    return (
      <div className="mobile-shell p-6 text-center">
        <p className="text-sm text-rose-600">Loan record not found.</p>
        <button onClick={() => navigate('/loans')} className="mt-3 text-sm font-bold text-brand-600">
          Back to Customer List
        </button>
      </div>
    );
  }

  const device = loan.device;
  const photo = resolveAssetUrl(loan.photoUrl);
  const isReleased = device.actualStatus === 'UNINSTALLED';
  const outOfSync = device.desiredStatus !== device.actualStatus;

  return (
    <div className="mobile-shell pb-10">
      {/* Header */}
      <header className="sticky top-0 z-20 flex items-center justify-between bg-slate-900 px-4 py-3.5 text-white shadow">
        <button onClick={() => navigate('/loans')} className="rounded-lg p-1.5 hover:bg-white/15">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="text-base font-bold">Android Details</h1>
        <button onClick={loadAll} className="rounded-lg p-1.5 hover:bg-white/15" aria-label="Refresh">
          <RefreshCw className={`h-5 w-5 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </header>

      <main className="space-y-4 px-4 pt-4">
        {feedback && (
          <div
            className={`rounded-xl p-3 text-xs font-semibold ${
              feedback.type === 'ok'
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                : 'bg-rose-50 text-rose-800 border border-rose-200'
            }`}
          >
            {feedback.text}
          </div>
        )}

        {/* Top Identity Card (Matches Reference Screen) */}
        <section className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          {photo ? (
            <img
              src={photo}
              alt={loan.customerName}
              className="h-20 w-20 rounded-full object-cover ring-2 ring-slate-200"
            />
          ) : (
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-slate-800 text-2xl font-bold text-white">
              {loan.customerName.slice(0, 1).toUpperCase()}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <p className="font-mono text-lg font-black tracking-wider text-brand-700">
              {loan.activationCode}
            </p>
            <p className="truncate text-xs font-medium text-slate-500">
              {device.deviceModel || 'Awaiting 6-Tap QR Enrollment'}
            </p>
            <div className="mt-2">
              <StatusBadge status={device.actualStatus} />
            </div>
          </div>
        </section>

        {/* Device Status & Dual-State Sync Card (Dark Card Inspired by Reference) */}
        <section className="rounded-2xl bg-slate-700 p-4 text-white shadow">
          <h2 className="border-b border-slate-500 pb-2 text-sm font-bold">Device Status</h2>
          <div className="mt-3 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-300">Desired Status</span>
              <span className="font-bold text-amber-300">{device.desiredStatus}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-300">Actual Status</span>
              <span className="font-bold text-emerald-300">{device.actualStatus}</span>
            </div>
            {outOfSync && (
              <div className="rounded-lg bg-amber-500/20 px-2.5 py-1.5 text-[11px] text-amber-200">
                Pending sync: Command queued. Device will reconcile on next heartbeat or FCM wake.
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-slate-300">Auto Lock</span>
              <span className={device.autoLockEnabled ? 'font-bold text-emerald-300' : 'text-slate-300'}>
                {device.autoLockEnabled ? 'Enabled' : 'Disabled'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-300">Last Heartbeat</span>
              <span>{formatDateTime(device.lastHeartbeatAt)}</span>
            </div>
            <div className="flex items-center justify-between pt-1">
              <span className="text-slate-300">OUC Code (Offline Unlock)</span>
              <button
                onClick={() => device.currentOuc && copyText('ouc', device.currentOuc)}
                className="flex items-center gap-1.5 rounded-lg bg-slate-800 px-2.5 py-1 font-mono text-sm font-bold tracking-widest text-amber-300"
              >
                {device.currentOuc || '--------'}
                {copiedField === 'ouc' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              </button>
            </div>
          </div>
        </section>

        {/* Customer & Product Info */}
        <section className="rounded-2xl bg-slate-700 p-4 text-white shadow">
          <h2 className="border-b border-slate-500 pb-2 text-sm font-bold">
            Customer &amp; Product Info
          </h2>
          <div className="mt-3 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-300">Name</span>
              <span className="font-semibold">{loan.customerName}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-300">Mobile</span>
              <a href={`tel:${loan.mobile}`} className="flex items-center gap-1 font-semibold text-sky-300">
                <Phone className="h-3 w-3" /> {loan.mobile}
              </a>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-300">Loan By</span>
              <span>{loan.financierName}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-300">IMEI 1</span>
              <button
                onClick={() => copyText('imei1', device.imei1)}
                className="flex items-center gap-1 font-mono"
              >
                {device.imei1}
                {copiedField === 'imei1' ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Copy className="h-3.5 w-3.5" />}
              </button>
            </div>
            {device.imei2 && (
              <div className="flex items-center justify-between">
                <span className="text-slate-300">IMEI 2</span>
                <button
                  onClick={() => copyText('imei2', device.imei2!)}
                  className="flex items-center gap-1 font-mono"
                >
                  {device.imei2}
                  {copiedField === 'imei2' ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Copy className="h-3.5 w-3.5" />}
                </button>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-slate-300">Mandate</span>
              <span>{loan.mandateEnabled ? 'Yes' : 'No'}</span>
            </div>
          </div>
        </section>

        {/* Download Agreement CTA */}
        <button
          onClick={() => api.downloadAgreementPdf(loan.id, loan.activationCode)}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white py-3 text-sm font-bold text-slate-900 shadow-sm hover:bg-slate-50"
        >
          <Download className="h-4 w-4 text-brand-600" /> Download Signed Agreement PDF
        </button>

        {/* Commands Teal Panel (Safe & RBI/Play-Protect Compliant Only) */}
        <section className="rounded-2xl bg-teal-600 p-4 shadow-md">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-base font-extrabold text-white">Commands</h2>
            <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-bold text-white">
              EMI: {loan.paidEmis}/{loan.emiCount} Paid
            </span>
          </div>

          <div className="space-y-2.5">
            <button
              onClick={() => setShowPayModal(true)}
              disabled={isReleased}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-white py-3 text-sm font-extrabold text-slate-900 shadow disabled:opacity-50"
            >
              <IndianRupee className="h-4 w-4 text-emerald-600" />
              EMI Details &amp; Record Payment (₹{loan.emiAmount}/mo)
            </button>

            <button
              onClick={handleToggleAutoLock}
              disabled={isReleased}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-white py-3 text-sm font-extrabold text-rose-600 shadow disabled:opacity-50"
            >
              <ShieldAlert className="h-4 w-4" />
              {device.autoLockEnabled ? 'Disable Auto Lock' : 'Enable Auto Lock'}
            </button>

            {/* Safe 2-Column Command Buttons */}
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                disabled={isReleased || busyCmd !== null}
                onClick={() =>
                  runCommand('EMI_ALERT', {
                    message: `Reminder: Your EMI of INR ${loan.emiAmount} is due. Please pay promptly.`,
                  })
                }
                className="flex items-center justify-center gap-2 rounded-xl bg-white px-3 py-3 text-xs font-bold text-slate-900 shadow disabled:opacity-50"
              >
                <Bell className="h-4 w-4 text-brand-500" /> EMI Alert
              </button>

              <button
                disabled={isReleased || busyCmd !== null}
                onClick={() => runCommand('REBOOT')}
                className="flex items-center justify-center gap-2 rounded-xl bg-white px-3 py-3 text-xs font-bold text-slate-900 shadow disabled:opacity-50"
              >
                <RotateCcw className="h-4 w-4 text-brand-500" /> Reboot
              </button>

              <button
                disabled={isReleased || busyCmd !== null}
                onClick={() => runCommand('SUSPEND_APPS')}
                className="flex items-center justify-center gap-2 rounded-xl bg-white px-3 py-3 text-xs font-bold text-slate-900 shadow disabled:opacity-50"
              >
                <EyeOff className="h-4 w-4 text-orange-600" /> Suspend Apps
              </button>

              <button
                disabled={isReleased || busyCmd !== null}
                onClick={() => runCommand('UNSUSPEND_APPS')}
                className="flex items-center justify-center gap-2 rounded-xl bg-white px-3 py-3 text-xs font-bold text-slate-900 shadow disabled:opacity-50"
              >
                <Eye className="h-4 w-4 text-emerald-600" /> Unsuspend Apps
              </button>

              <button
                disabled={isReleased || busyCmd !== null}
                onClick={() =>
                  runCommand('SET_WALLPAPER', {
                    text: `EMI INR ${loan.emiAmount} Due - ${loan.financierName}`,
                  })
                }
                className="flex items-center justify-center gap-2 rounded-xl bg-white px-3 py-3 text-xs font-bold text-slate-900 shadow disabled:opacity-50"
              >
                <ImageIcon className="h-4 w-4 text-brand-500" /> Add Wallpaper
              </button>

              <button
                disabled={isReleased || busyCmd !== null}
                onClick={() => runCommand('REMOVE_WALLPAPER')}
                className="flex items-center justify-center gap-2 rounded-xl bg-white px-3 py-3 text-xs font-bold text-slate-900 shadow disabled:opacity-50"
              >
                <ImageOff className="h-4 w-4 text-slate-600" /> Remove Wallpaper
              </button>

              <button
                disabled={isReleased || busyCmd !== null}
                onClick={() => runCommand('LOCK_CAMERA')}
                className="flex items-center justify-center gap-2 rounded-xl bg-white px-3 py-3 text-xs font-bold text-slate-900 shadow disabled:opacity-50"
              >
                <CameraOff className="h-4 w-4 text-rose-600" /> Lock Camera
              </button>

              <button
                disabled={isReleased || busyCmd !== null}
                onClick={() => runCommand('UNLOCK_CAMERA')}
                className="flex items-center justify-center gap-2 rounded-xl bg-white px-3 py-3 text-xs font-bold text-slate-900 shadow disabled:opacity-50"
              >
                <Camera className="h-4 w-4 text-emerald-600" /> Unlock Camera
              </button>
            </div>

            {/* Critical Commands Section */}
            <div className="pt-3">
              <h3 className="mb-2 text-xs font-extrabold uppercase tracking-wider text-teal-100">
                Critical Commands
              </h3>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  disabled={isReleased || busyCmd !== null}
                  onClick={() =>
                    setConfirmCmd({
                      type: 'LOCK',
                      title: 'Lock Customer Device?',
                      description:
                        'Places phone into Kiosk lock screen. Incoming calls, SMS, and Emergency 112 remain active. Blocked automatically if RBI 60-DPD rule is enabled and unmet.',
                    })
                  }
                  className="flex items-center justify-center gap-2 rounded-xl bg-white py-3.5 text-sm font-black text-rose-700 shadow disabled:opacity-50"
                >
                  <Lock className="h-4 w-4" /> Lock
                </button>

                <button
                  disabled={isReleased || busyCmd !== null}
                  onClick={() => runCommand('UNLOCK')}
                  className="flex items-center justify-center gap-2 rounded-xl bg-white py-3.5 text-sm font-black text-emerald-700 shadow disabled:opacity-50"
                >
                  <Unlock className="h-4 w-4" /> Unlock
                </button>
              </div>

              <button
                disabled={isReleased || busyCmd !== null}
                onClick={() =>
                  setConfirmCmd({
                    type: 'UNINSTALL',
                    title: 'Permanently Release & Uninstall?',
                    description:
                      'This removes Device Owner management, clears all restrictions, and lets the customer uninstall the locker permanently. Use ONLY after final EMI closure.',
                  })
                }
                className="mt-2.5 flex w-full items-center justify-center gap-2 rounded-xl bg-slate-950 py-3.5 text-sm font-extrabold text-white shadow disabled:opacity-40"
              >
                <Trash2 className="h-4 w-4 text-rose-400" /> Permanent Release / Uninstall
              </button>
            </div>
          </div>
        </section>

        {/* Recent Command Delivery Logs */}
        <section className="rounded-2xl bg-white p-4 shadow-sm">
          <div className="mb-2 flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-slate-600">
            <Clock className="h-4 w-4" /> Command Delivery Timeline
          </div>
          {commands.length === 0 ? (
            <p className="text-xs text-slate-400">No remote commands issued yet.</p>
          ) : (
            <div className="space-y-2">
              {commands.slice(0, 8).map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs"
                >
                  <div>
                    <p className="font-bold text-slate-800">{c.commandType}</p>
                    <p className="text-[10px] text-slate-500">{formatDateTime(c.createdAt)}</p>
                  </div>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      c.deliveryStatus === 'ACKED'
                        ? 'bg-emerald-100 text-emerald-700'
                        : c.deliveryStatus === 'FAILED'
                        ? 'bg-rose-100 text-rose-700'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {c.deliveryStatus}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Record EMI Payment Modal */}
      {showPayModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <form onSubmit={handleRecordPayment} className="w-full max-w-sm rounded-2xl bg-white p-5">
            <h3 className="text-base font-bold text-slate-900">Record EMI Payment</h3>
            <p className="mt-1 text-xs text-slate-500">
              Paid {loan.paidEmis} of {loan.emiCount} EMIs (₹{loan.emiAmount}/mo). Next due:{' '}
              {loan.nextDueDate.slice(0, 10)}.
            </p>
            <div className="mt-4 space-y-3">
              <div>
                <label className="text-xs font-semibold text-slate-600">Number of EMIs Paid Now</label>
                <input
                  type="number"
                  min={1}
                  max={Math.max(1, loan.emiCount - loan.paidEmis)}
                  value={emisPaidNow}
                  onChange={(e) => setEmisPaidNow(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600">UPI / Receipt Reference</label>
                <input
                  type="text"
                  placeholder="e.g., UPI-4352678910"
                  value={payRef}
                  onChange={(e) => setPayRef(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
                />
              </div>
            </div>
            <p className="mt-3 rounded-lg bg-emerald-50 p-2 text-[11px] text-emerald-800">
              Recording payment automatically dispatches <strong>UNLOCK</strong> (or permanent{' '}
              <strong>UNINSTALL</strong> if this closes the final EMI).
            </p>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setShowPayModal(false)}
                className="rounded-xl border border-slate-300 py-2.5 text-xs font-bold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busyCmd === 'PAYMENT'}
                className="rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white"
              >
                {busyCmd === 'PAYMENT' ? 'Saving...' : 'Confirm Payment'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Critical Command Confirmation Modal */}
      {confirmCmd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-5">
            <h3 className="text-base font-extrabold text-rose-700">{confirmCmd.title}</h3>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">{confirmCmd.description}</p>
            <div className="mt-5 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setConfirmCmd(null)}
                className="rounded-xl border border-slate-300 py-2.5 text-xs font-bold text-slate-700"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busyCmd !== null}
                onClick={() => runCommand(confirmCmd.type)}
                className="rounded-xl bg-rose-600 py-2.5 text-xs font-bold text-white"
              >
                {busyCmd ? 'Sending...' : `Yes, Execute ${confirmCmd.type}`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
