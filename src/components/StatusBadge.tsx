import type { DeviceStatus } from '../types/api';

const STYLES: Record<DeviceStatus, { bg: string; text: string; label: string }> = {
  PENDING_ENROLLMENT: { bg: 'bg-amber-100', text: 'text-amber-800', label: 'PENDING SETUP' },
  UNLOCKED: { bg: 'bg-emerald-100', text: 'text-emerald-800', label: 'UNLOCKED' },
  RESTRICTED_STAGE_1: { bg: 'bg-orange-100', text: 'text-orange-800', label: 'STAGE 1 RESTRICTED' },
  LOCKED: { bg: 'bg-rose-100', text: 'text-rose-800', label: 'LOCKED' },
  UNINSTALLED: { bg: 'bg-slate-200', text: 'text-slate-700', label: 'RELEASED' },
};

export function StatusBadge({ status }: { status?: DeviceStatus }) {
  const s = status ? STYLES[status] : STYLES.PENDING_ENROLLMENT;
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold ${s.bg} ${s.text}`}>
      {s.label}
    </span>
  );
}
