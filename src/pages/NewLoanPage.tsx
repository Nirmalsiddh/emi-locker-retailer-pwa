import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ScanBarcode, Camera, FileCheck2 } from 'lucide-react';
import { api } from '../api/client';
import { ImeiScannerModal } from '../components/ImeiScannerModal';
import { QrProvisioningModal } from '../components/QrProvisioningModal';
import { SignaturePad } from '../components/SignaturePad';
import type { CreateLoanResponse } from '../types/api';

const FINANCIERS = [
  'Self Finance',
  'TVS Credit',
  'Bajaj Finserv',
  'IDFC First',
  'HDB Financial',
  'HDFC Bank',
  'Home Credit',
  'Other',
];

export function NewLoanPage() {
  const navigate = useNavigate();

  // Customer & Loan State
  const [customerName, setCustomerName] = useState('');
  const [mobile, setMobile] = useState('');
  const [alternateMobile, setAlternateMobile] = useState('');
  const [financierName, setFinancierName] = useState('Self Finance');
  const [imei1, setImei1] = useState('');
  const [imei2, setImei2] = useState('');
  const [totalAmount, setTotalAmount] = useState('18000');
  const [downPayment, setDownPayment] = useState('3000');
  const [emiAmount, setEmiAmount] = useState('2500');
  const [emiCount, setEmiCount] = useState('6');
  const [emiDueDay, setEmiDueDay] = useState('5');
  const [mandateEnabled, setMandateEnabled] = useState(false);

  // Identity Files & Signature
  const [customerPhoto, setCustomerPhoto] = useState<File | null>(null);
  const [idProof, setIdProof] = useState<File | null>(null);
  const [addressProof, setAddressProof] = useState<File | null>(null);
  const [signatureBlob, setSignatureBlob] = useState<Blob | null>(null);
  const [consentAccepted, setConsentAccepted] = useState(false);
  const [showTerms, setShowTerms] = useState(false);

  // Scanner & Submission State
  const [scanTarget, setScanTarget] = useState<'imei1' | 'imei2' | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdResult, setCreatedResult] = useState<CreateLoanResponse | null>(null);

  const handleSignatureChange = useCallback((blob: Blob | null) => {
    setSignatureBlob(blob);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!/^\d{15}$/.test(imei1)) {
      setError('IMEI 1 must be exactly 15 digits.');
      return;
    }
    if (imei2 && !/^\d{15}$/.test(imei2)) {
      setError('IMEI 2 must be exactly 15 digits if provided.');
      return;
    }
    if (!customerPhoto) {
      setError('Customer Photo is required.');
      return;
    }
    if (!signatureBlob) {
      setError('Customer Digital Signature is required.');
      return;
    }
    if (!consentAccepted) {
      setError('Borrower must accept the Device Locking Terms & Conditions.');
      return;
    }

    const fd = new FormData();
    fd.append('customerName', customerName.trim());
    fd.append('mobile', mobile.trim());
    if (alternateMobile.trim()) fd.append('alternateMobile', alternateMobile.trim());
    fd.append('financierName', financierName);
    fd.append('imei1', imei1.trim());
    if (imei2.trim()) fd.append('imei2', imei2.trim());
    fd.append('totalAmount', totalAmount);
    fd.append('downPayment', downPayment);
    fd.append('emiAmount', emiAmount);
    fd.append('emiCount', emiCount);
    fd.append('emiDueDay', emiDueDay);
    fd.append('mandateEnabled', String(mandateEnabled));
    fd.append('consentAccepted', 'true');

    fd.append('customerPhoto', customerPhoto);
    fd.append('customerSignature', signatureBlob, 'signature.png');
    if (idProof) fd.append('idProof', idProof);
    if (addressProof) fd.append('addressProof', addressProof);

    setSubmitting(true);
    try {
      const res = await api.createLoan(fd);
      setCreatedResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create loan');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mobile-shell pb-10">
      <header className="sticky top-0 z-20 flex items-center gap-3 bg-brand-500 px-4 py-3.5 text-white shadow">
        <button onClick={() => navigate(-1)} className="rounded-lg p-1.5 hover:bg-white/15">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="text-base font-bold">New Android Locker</h1>
      </header>

      <form onSubmit={handleSubmit} className="space-y-6 px-4 pt-5">
        {/* Section 1: Customer Details */}
        <section className="space-y-3 rounded-2xl bg-white p-4 shadow-sm">
          <h2 className="text-sm font-extrabold text-brand-700">Customer Details</h2>

          <input
            type="text"
            required
            placeholder="Customer Full Name *"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-3 text-sm focus:border-brand-500 focus:outline-none"
          />

          <input
            type="tel"
            required
            placeholder="Mobile Number *"
            value={mobile}
            onChange={(e) => setMobile(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-3 text-sm focus:border-brand-500 focus:outline-none"
          />

          <input
            type="tel"
            placeholder="Alternate Number (Optional)"
            value={alternateMobile}
            onChange={(e) => setAlternateMobile(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-3 text-sm focus:border-brand-500 focus:outline-none"
          />

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-500">Loan By</label>
            <select
              value={financierName}
              onChange={(e) => setFinancierName(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-sm focus:border-brand-500 focus:outline-none"
            >
              {FINANCIERS.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </div>
        </section>

        {/* Section 2: IMEI Details with Cross-Browser Barcode Scanner */}
        <section className="space-y-3 rounded-2xl bg-white p-4 shadow-sm">
          <h2 className="text-sm font-extrabold text-brand-700">IMEI Details</h2>

          <div className="relative">
            <input
              type="text"
              inputMode="numeric"
              maxLength={15}
              required
              placeholder="IMEI 1 (15 digits) *"
              value={imei1}
              onChange={(e) => setImei1(e.target.value.replace(/\D/g, ''))}
              className="w-full rounded-xl border border-slate-300 py-3 pl-3.5 pr-12 font-mono text-sm focus:border-brand-500 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setScanTarget('imei1')}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg bg-brand-50 p-2 text-brand-600"
              title="Scan IMEI 1 Barcode"
            >
              <ScanBarcode className="h-5 w-5" />
            </button>
          </div>

          <div className="relative">
            <input
              type="text"
              inputMode="numeric"
              maxLength={15}
              placeholder="IMEI 2 (Optional 15 digits)"
              value={imei2}
              onChange={(e) => setImei2(e.target.value.replace(/\D/g, ''))}
              className="w-full rounded-xl border border-slate-300 py-3 pl-3.5 pr-12 font-mono text-sm focus:border-brand-500 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setScanTarget('imei2')}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg bg-brand-50 p-2 text-brand-600"
              title="Scan IMEI 2 Barcode"
            >
              <ScanBarcode className="h-5 w-5" />
            </button>
          </div>
        </section>

        {/* Section 3: EMI Schedule */}
        <section className="space-y-3 rounded-2xl bg-white p-4 shadow-sm">
          <h2 className="text-sm font-extrabold text-brand-700">Loan & EMI Terms</h2>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-semibold text-slate-500">Phone Price (INR)</label>
              <input
                type="number"
                required
                value={totalAmount}
                onChange={(e) => setTotalAmount(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-500">Down Payment (INR)</label>
              <input
                type="number"
                required
                value={downPayment}
                onChange={(e) => setDownPayment(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-500">Monthly EMI (INR)</label>
              <input
                type="number"
                required
                value={emiAmount}
                onChange={(e) => setEmiAmount(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-500">Total EMIs (Months)</label>
              <input
                type="number"
                min={1}
                max={60}
                required
                value={emiCount}
                onChange={(e) => setEmiCount(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 pt-1">
            <div className="flex-1">
              <label className="text-[11px] font-semibold text-slate-500">EMI Due Day (1–28)</label>
              <input
                type="number"
                min={1}
                max={28}
                required
                value={emiDueDay}
                onChange={(e) => setEmiDueDay(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm"
              />
            </div>
            <label className="mt-5 flex items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={mandateEnabled}
                onChange={(e) => setMandateEnabled(e.target.checked)}
                className="h-4 w-4 rounded accent-brand-500"
              />
              E-Mandate Active
            </label>
          </div>
        </section>

        {/* Section 4: Customer Identity Uploads */}
        <section className="space-y-3 rounded-2xl bg-white p-4 shadow-sm">
          <h2 className="text-sm font-extrabold text-brand-700">Customer Identity</h2>

          <div>
            <p className="mb-1.5 text-xs font-semibold text-slate-700">Customer Photo (Required) *</p>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-bold text-white">
              <Camera className="h-4 w-4" />
              {customerPhoto ? customerPhoto.name.slice(0, 24) : 'Capture / Choose Photo'}
              <input
                type="file"
                accept="image/*"
                capture="user"
                className="hidden"
                onChange={(e) => setCustomerPhoto(e.target.files?.[0] || null)}
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <div>
              <p className="mb-1.5 text-xs font-semibold text-slate-600">ID Proof (Optional)</p>
              <label className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-slate-800 px-3 py-2.5 text-xs font-semibold text-white">
                <FileCheck2 className="h-4 w-4" />
                {idProof ? 'Selected' : 'Choose Image'}
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  className="hidden"
                  onChange={(e) => setIdProof(e.target.files?.[0] || null)}
                />
              </label>
            </div>

            <div>
              <p className="mb-1.5 text-xs font-semibold text-slate-600">Address Proof (Optional)</p>
              <label className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-slate-800 px-3 py-2.5 text-xs font-semibold text-white">
                <FileCheck2 className="h-4 w-4" />
                {addressProof ? 'Selected' : 'Choose Image'}
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  className="hidden"
                  onChange={(e) => setAddressProof(e.target.files?.[0] || null)}
                />
              </label>
            </div>
          </div>
        </section>

        {/* Section 5: Touch Signature Pad & Consent */}
        <section className="space-y-3 rounded-2xl bg-white p-4 shadow-sm">
          <h2 className="text-sm font-extrabold text-brand-700">Customer Signature *</h2>
          <SignaturePad onChange={handleSignatureChange} />

          <label className="flex items-start gap-2.5 pt-2 text-xs text-slate-700">
            <input
              type="checkbox"
              checked={consentAccepted}
              onChange={(e) => setConsentAccepted(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded accent-brand-500"
            />
            <span>
              Borrower explicitly consents to Android Device Owner EMI management and agrees to the{' '}
              <button
                type="button"
                onClick={() => setShowTerms(true)}
                className="font-bold text-brand-600 underline"
              >
                Terms &amp; Conditions
              </button>
              .
            </span>
          </label>
        </section>

        {error && (
          <div className="rounded-xl bg-rose-50 p-3 text-xs font-semibold text-rose-700">{error}</div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-xl bg-brand-500 py-3.5 text-sm font-extrabold text-white shadow-md hover:bg-brand-600 disabled:opacity-50"
        >
          {submitting ? 'Generating Code & Agreement PDF...' : 'Generate Code & 6-Tap QR (1 Key)'}
        </button>
      </form>

      {/* Camera Barcode Scanner */}
      <ImeiScannerModal
        open={scanTarget !== null}
        label={scanTarget === 'imei2' ? 'IMEI 2' : 'IMEI 1'}
        onDetected={(val) => {
          if (scanTarget === 'imei1') setImei1(val);
          if (scanTarget === 'imei2') setImei2(val);
        }}
        onClose={() => setScanTarget(null)}
      />

      {/* Explicit Consent Terms Modal */}
      {showTerms && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="max-h-[80vh] w-full max-w-sm overflow-y-auto rounded-2xl bg-white p-5">
            <h3 className="text-base font-bold text-slate-900">Device Financing Consent Terms</h3>
            <ul className="mt-3 list-disc space-y-2 pl-4 text-xs text-slate-600">
              <li>Applies strictly to the financed handset identified by IMEI 1.</li>
              <li>Payment reminders are sent before any restriction.</li>
              <li>Incoming calls, SMS, and Emergency SOS (112) stay active even when locked.</li>
              <li>Personal contacts, photos, SMS content, call logs, and GPS location are never read or collected.</li>
              <li>Restrictions lift automatically upon payment and are permanently removed on final EMI closure.</li>
            </ul>
            <button
              type="button"
              onClick={() => setShowTerms(false)}
              className="mt-4 w-full rounded-xl bg-brand-500 py-2.5 text-xs font-bold text-white"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Post-Creation 6-Tap QR Modal */}
      {createdResult && (
        <QrProvisioningModal
          loanId={createdResult.loan.id}
          activationCode={createdResult.loan.activationCode}
          qrPayload={createdResult.provisioningQrPayload}
          onContinue={() => navigate(`/loans/${createdResult.loan.id}`, { replace: true })}
        />
      )}
    </div>
  );
}
