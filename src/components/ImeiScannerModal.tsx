import { useEffect, useId, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { X, ScanBarcode } from 'lucide-react';

interface ImeiScannerModalProps {
  open: boolean;
  label: string;
  onDetected: (imei: string) => void;
  onClose: () => void;
}

/**
 * Cross-browser barcode/QR scanner using html5-qrcode.
 * Works on both Android Chrome and iOS Safari (unlike native BarcodeDetector).
 */
export function ImeiScannerModal({ open, label, onDetected, onClose }: ImeiScannerModalProps) {
  const regionId = useId().replace(/:/g, '');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setError(null);
    const scanner = new Html5Qrcode(regionId);
    let stopped = false;

    scanner
      .start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 260, height: 140 } },
        (decodedText) => {
          const digits = decodedText.replace(/\D/g, '');
          const candidate = digits.length >= 15 ? digits.slice(0, 15) : decodedText.trim();
          if (!stopped) {
            stopped = true;
            scanner.stop().finally(() => {
              onDetected(candidate);
              onClose();
            });
          }
        },
        () => {
          // Ignore per-frame decode misses
        }
      )
      .catch((err) => {
        setError(
          err?.message || 'Camera permission denied or unavailable. Ensure HTTPS is used on mobile.'
        );
      });

    return () => {
      if (!stopped) {
        stopped = true;
        scanner.stop().catch(() => undefined);
      }
    };
  }, [open, regionId, onDetected, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
      <div className="w-full max-w-sm overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between bg-brand-500 px-4 py-3 text-white">
          <div className="flex items-center gap-2 font-semibold">
            <ScanBarcode className="h-5 w-5" />
            <span>Scan {label}</span>
          </div>
          <button onClick={onClose} className="rounded-lg p-1 hover:bg-white/15" aria-label="Close">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-4">
          <div id={regionId} className="min-h-[240px] w-full overflow-hidden rounded-xl bg-black" />
          {error ? (
            <p className="mt-3 rounded-lg bg-rose-50 p-2.5 text-xs text-rose-700">{error}</p>
          ) : (
            <p className="mt-3 text-center text-xs text-slate-500">
              Point camera at the 15-digit IMEI barcode on the phone box or dial *#06# on the handset.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
