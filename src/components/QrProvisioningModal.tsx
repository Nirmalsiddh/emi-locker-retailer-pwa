import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Check, Copy, Download, ArrowRight, ShieldCheck } from 'lucide-react';
import { api } from '../api/client';

interface QrProvisioningModalProps {
  loanId: string;
  activationCode: string;
  qrPayload: Record<string, unknown>;
  onContinue: () => void;
}

export function QrProvisioningModal({
  loanId,
  activationCode,
  qrPayload,
  onContinue,
}: QrProvisioningModalProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    QRCode.toDataURL(JSON.stringify(qrPayload), {
      width: 300,
      margin: 2,
      errorCorrectionLevel: 'M',
    })
      .then(setQrDataUrl)
      .catch(console.error);
  }, [qrPayload]);

  const copyCode = async () => {
    await navigator.clipboard.writeText(activationCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/75 p-4">
      <div className="w-full max-w-sm rounded-2xl bg-white p-5 shadow-2xl">
        <div className="flex items-center gap-2 text-emerald-700">
          <ShieldCheck className="h-6 w-6" />
          <h2 className="text-lg font-bold">Device Ready for 6-Tap QR Setup</h2>
        </div>

        <div className="mt-3 flex items-center justify-between rounded-xl bg-slate-100 px-3.5 py-2.5">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">
              Activation Code
            </p>
            <p className="font-mono text-lg font-bold tracking-wider text-brand-700">
              {activationCode}
            </p>
          </div>
          <button
            type="button"
            onClick={copyCode}
            className="flex items-center gap-1 rounded-lg bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 shadow-sm"
          >
            {copied ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>

        <div className="mt-4 flex flex-col items-center rounded-xl border border-slate-200 bg-white p-3">
          {qrDataUrl ? (
            <img src={qrDataUrl} alt="Android 6-Tap Provisioning QR" className="h-64 w-64" />
          ) : (
            <div className="flex h-64 w-64 items-center justify-center text-xs text-slate-400">
              Generating QR...
            </div>
          )}
          <ol className="mt-3 list-decimal space-y-1 pl-4 text-xs text-slate-600">
            <li>Turn on the <strong>brand-new or factory-reset</strong> Android phone.</li>
            <li>On the Welcome screen, <strong>tap 6 times</strong> in the same spot.</li>
            <li>Connect to Wi-Fi and scan this QR code to install Device Owner DPC.</li>
          </ol>
        </div>

        <div className="mt-4 space-y-2.5">
          <button
            type="button"
            onClick={() => api.downloadAgreementPdf(loanId, activationCode)}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            <Download className="h-4 w-4" /> Download Signed Agreement PDF
          </button>
          <button
            type="button"
            onClick={onContinue}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-500 py-3 text-sm font-bold text-white hover:bg-brand-600"
          >
            Open Device Control Panel <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
