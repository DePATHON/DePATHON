import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  ClipboardPaste,
  Clock,
  ImagePlus,
  Loader2,
  ShieldCheck,
  X,
} from 'lucide-react';

interface PaymentStepProps {
  existingRejectionReason?: string | null;
  isSubmitting: boolean;
  errorMessage?: string | null;
  onBack?: () => void;
  onCompletePayment: (payload: {
    transactionReference: string;
    screenshotDataUrl?: string;
  }) => Promise<void>;
  onPayLater?: () => Promise<void>;
  isReturningPayment?: boolean;
}

const INSTRUCTIONS = [
  'Open PhonePe or any supported UPI app on your phone.',
  'Scan the official DEPATHON QR code shown on the left.',
  'Pay exactly ₹60 (flat fee per team of 1–4 participants).',
  'Copy the 12-digit UTR / Transaction Reference and submit below.',
];

export const PaymentStep: React.FC<PaymentStepProps> = ({
  existingRejectionReason,
  isSubmitting,
  errorMessage,
  onBack,
  onCompletePayment,
  onPayLater,
  isReturningPayment = false,
}) => {
  const [utr, setUtr] = useState('');
  const [utrError, setUtrError] = useState<string | null>(null);
  const [screenshotDataUrl, setScreenshotDataUrl] = useState<string | undefined>(undefined);
  const [screenshotName, setScreenshotName] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [activeAction, setActiveAction] = useState<'complete' | 'later' | null>(null);
  const submitLockRef = useRef(false);

  const busy = isSubmitting || activeAction !== null;

  const handlePasteUtr = async () => {
    if (busy) return;
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setUtr(text.trim());
        setUtrError(null);
      }
    } catch {
      // Clipboard API may be unavailable; user can paste manually
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (busy) return;
    setUploadError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setUploadError('Please upload a valid image file (PNG, JPG, WEBP).');
      return;
    }

    if (file.size > 4 * 1024 * 1024) {
      setUploadError('Screenshot must be under 4 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setScreenshotDataUrl(reader.result);
        setScreenshotName(file.name);
      }
    };
    reader.onerror = () => {
      setUploadError('Failed to read image file. Please try another screenshot.');
    };
    reader.readAsDataURL(file);
  };

  const handleSubmitPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy || submitLockRef.current) return;

    const cleaned = utr.trim();
    if (cleaned.length < 6) {
      setUtrError('Please enter your UPI Transaction Reference / UTR (at least 6 characters).');
      return;
    }

    setUtrError(null);
    submitLockRef.current = true;
    setActiveAction('complete');
    try {
      await onCompletePayment({
        transactionReference: cleaned,
        screenshotDataUrl,
      });
    } finally {
      submitLockRef.current = false;
      setActiveAction(null);
    }
  };

  const handlePayLaterClick = async () => {
    if (!onPayLater || busy || submitLockRef.current) return;
    submitLockRef.current = true;
    setActiveAction('later');
    try {
      await onPayLater();
    } finally {
      submitLockRef.current = false;
      setActiveAction(null);
    }
  };

  return (
    <section
      aria-labelledby="payment-heading"
      className="space-y-6 font-['Space_Grotesk',sans-serif]"
    >
      {/* Header */}
      <div className="space-y-2 text-center">
        <p className="font-mono-tech text-[11px] tracking-[0.26em] text-[#B07D37] uppercase">
          STEP 03 // PHONEPE UPI CHECKOUT
        </p>
        <h2
          id="payment-heading"
          className="font-['Space_Grotesk',sans-serif] text-2xl font-bold tracking-[0.14em] text-[#DBD8CC] uppercase sm:text-3xl"
        >
          SECURE YOUR ENTRY
        </h2>
      </div>

      {/* Rejection Notice */}
      {existingRejectionReason && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-sm border border-rose-500/55 bg-rose-950/40 p-4 text-xs text-rose-200"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
          <div>
            <p className="font-mono-tech font-semibold tracking-wider text-rose-300 uppercase">
              PREVIOUS PAYMENT REJECTED
            </p>
            <p className="mt-1 text-rose-200/90">Reason: {existingRejectionReason}</p>
            <p className="mt-1 text-rose-200/75">
              Please complete the ₹60 payment and submit a valid Transaction Reference / UTR below.
            </p>
          </div>
        </div>
      )}

      {/* Flat Fee Banner */}
      <div className="flex flex-col items-center justify-between gap-3 rounded-sm border border-[#78461B]/75 bg-gradient-to-r from-[#050606] via-[#152416]/80 to-[#050606] px-5 py-4 sm:flex-row">
        <div>
          <span className="font-mono-tech text-[10px] tracking-[0.24em] text-[#B07D37] uppercase">
            OFFICIAL ENTRY FEE
          </span>
          <p className="mt-0.5 font-['Space_Grotesk',sans-serif] text-2xl font-bold tracking-[0.1em] text-[#04FC9D]">
            ₹60 TOTAL PER TEAM
          </p>
        </div>
        <div className="text-center sm:text-right">
          <p className="font-mono-tech text-xs font-medium tracking-[0.16em] text-[#DBD8CC] uppercase">
            FLAT TEAM FEE — NO PER-PERSON CHARGE
          </p>
          <p className="mt-0.5 text-xs text-[#DBD8CC]/70">
            ₹60 total regardless of 1, 2, 3, or 4 participants.
          </p>
        </div>
      </div>

      {/* Main Grid: QR Card + Claim Form */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Official PhonePe QR Card (unmodified, uncropped, zero overlays) */}
        <div className="flex flex-col items-center justify-between rounded-sm border border-[#1D761C]/60 bg-[#050606]/90 p-5 backdrop-blur-xl lg:col-span-5">
          <div className="w-full text-center">
            <span className="inline-flex items-center gap-1.5 rounded-sm border border-[#07C894]/45 bg-[#152416]/80 px-3 py-1 font-mono-tech text-[10px] tracking-[0.2em] text-[#07C894] uppercase">
              <ShieldCheck className="h-3.5 w-3.5 text-[#04FC9D]" />
              OFFICIAL PHONEPE QR
            </span>
          </div>

          <div className="my-5 flex w-full items-center justify-center rounded-sm border border-[#585855]/45 bg-[#050606] p-3">
            <img
              src="/images/phonepe-qr.jpg"
              alt="Official DEPATHON PhonePe QR Code for ₹60 team registration fee"
              className="h-auto max-h-[380px] w-full max-w-[320px] object-contain"
            />
          </div>

          <p className="text-center font-mono-tech text-[11px] leading-relaxed tracking-wider text-[#DBD8CC]/75">
            Verify amount is <span className="font-semibold text-[#04FC9D]">₹60</span> in your UPI
            app before authorizing payment.
          </p>
        </div>

        {/* Right: Instructions + UTR + Screenshot Upload + Actions */}
        <form
          onSubmit={handleSubmitPayment}
          className="flex flex-col justify-between space-y-5 rounded-sm border border-[#585855]/50 bg-[#050606]/90 p-5 backdrop-blur-xl sm:p-6 lg:col-span-7"
        >
          <div className="space-y-5">
            {/* Scanning Instructions */}
            <div className="space-y-2.5">
              <h3 className="font-mono-tech text-[11px] tracking-[0.22em] text-[#B07D37] uppercase">
                HOW TO PAY
              </h3>
              <ol className="space-y-2">
                {INSTRUCTIONS.map((text, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 rounded-sm border border-[#585855]/30 bg-[#152416]/30 px-3.5 py-2.5 text-xs text-[#DBD8CC]/90"
                  >
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-sm border border-[#07C894]/50 bg-[#050606] font-mono-tech text-[10px] text-[#07C894]">
                      {idx + 1}
                    </span>
                    <span className="pt-0.5 leading-relaxed">{text}</span>
                  </li>
                ))}
              </ol>
            </div>

            {/* Transaction Reference / UTR */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="utr-input"
                  className="font-mono-tech text-[11px] tracking-[0.16em] text-[#DBD8CC] uppercase"
                >
                  Transaction Reference / UTR <span className="text-[#04FC9D]">*</span>
                </label>
                <button
                  type="button"
                  disabled={busy}
                  onClick={handlePasteUtr}
                  className="inline-flex items-center gap-1 font-mono-tech text-[10px] tracking-[0.14em] text-[#07C894] uppercase transition-colors hover:text-[#04FC9D] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <ClipboardPaste className="h-3 w-3" />
                  Paste UTR
                </button>
              </div>
              <input
                id="utr-input"
                type="text"
                disabled={busy}
                value={utr}
                onChange={(e) => {
                  setUtr(e.target.value);
                  if (utrError) setUtrError(null);
                }}
                placeholder="e.g. 412345678901 or T2604..."
                className={`w-full rounded-sm border bg-[#050606] px-3.5 py-2.5 font-mono-tech text-sm text-[#DBD8CC] placeholder-[#585855] transition-colors focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 ${
                  utrError
                    ? 'border-rose-500/75 focus:border-rose-400'
                    : 'border-[#585855]/60 focus:border-[#07C894]'
                }`}
              />
              {utrError ? (
                <p className="font-mono-tech text-[11px] text-rose-400">{utrError}</p>
              ) : (
                <p className="font-mono-tech text-[10px] text-[#585855]">
                  Find the 12-digit UTR / Transaction ID in your PhonePe or UPI payment receipt.
                </p>
              )}
            </div>

            {/* Optional Payment Screenshot Upload */}
            <div className="space-y-2">
              <label className="block font-mono-tech text-[11px] tracking-[0.16em] text-[#DBD8CC]/85 uppercase">
                Payment Screenshot <span className="text-[#585855]">(Optional)</span>
              </label>

              {!screenshotDataUrl ? (
                <label
                  className={`flex flex-col items-center justify-center gap-2 rounded-sm border border-dashed border-[#585855]/65 bg-[#050606]/75 px-4 py-5 text-center transition-colors ${
                    busy
                      ? 'cursor-not-allowed opacity-55'
                      : 'cursor-pointer hover:border-[#07C894]/70 hover:bg-[#152416]/25'
                  }`}
                >
                  <ImagePlus className="h-5 w-5 text-[#B07D37]" />
                  <span className="font-mono-tech text-xs text-[#DBD8CC]/85">
                    Click to attach payment screenshot
                  </span>
                  <span className="font-mono-tech text-[10px] text-[#585855]">
                    PNG, JPG, WEBP up to 4 MB
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    disabled={busy}
                    onChange={handleFileChange}
                    className="sr-only"
                  />
                </label>
              ) : (
                <div className="relative flex items-center gap-3 rounded-sm border border-[#1D761C]/70 bg-[#152416]/35 p-3">
                  <img
                    src={screenshotDataUrl}
                    alt="Uploaded payment screenshot preview"
                    className="h-16 w-16 rounded-sm border border-[#585855]/45 bg-[#050606] object-contain"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-mono-tech text-xs text-[#07C894]">
                      {screenshotName ?? 'Screenshot attached'}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#DBD8CC]/70">
                      Ready to submit for manual admin verification
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => {
                      setScreenshotDataUrl(undefined);
                      setScreenshotName(null);
                    }}
                    aria-label="Remove screenshot"
                    className="rounded-sm border border-[#585855]/55 p-1.5 text-[#DBD8CC]/75 transition-colors hover:border-rose-400 hover:text-rose-400 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}

              {uploadError && (
                <p className="font-mono-tech text-[11px] text-rose-400">{uploadError}</p>
              )}
            </div>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="rounded-sm border border-rose-500/55 bg-rose-950/35 px-3.5 py-2.5 font-mono-tech text-xs text-rose-300"
            >
              {errorMessage}
            </div>
          )}

          {/* Action Buttons */}
          <div className="space-y-3 border-t border-[#585855]/30 pt-4">
            <button
              type="submit"
              disabled={busy}
              className="inline-flex w-full items-center justify-center gap-2 rounded-sm border border-[#07C894]/85 bg-gradient-to-r from-[#152416] via-[#1D761C]/90 to-[#152416] px-6 py-3 font-mono-tech text-xs font-semibold tracking-[0.18em] text-[#04FC9D] uppercase shadow-[0_0_24px_rgba(7,200,148,0.2)] transition-all hover:border-[#04FC9D] hover:shadow-[0_0_32px_rgba(4,252,157,0.28)] disabled:cursor-not-allowed disabled:opacity-55"
            >
              {activeAction === 'complete' || (isSubmitting && activeAction !== 'later') ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>SUBMITTING CLAIM...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  <span>I HAVE COMPLETED PAYMENT</span>
                </>
              )}
            </button>

            <div className="flex flex-col gap-2.5 sm:flex-row">
              {onBack && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={onBack}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-sm border border-[#585855]/65 bg-[#050606] px-4 py-2.5 font-mono-tech text-[11px] tracking-[0.16em] text-[#DBD8CC] uppercase transition-colors hover:border-[#B07D37] hover:text-[#B07D37] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>{isReturningPayment ? 'BACK TO PROFILE' : 'BACK / EDIT DETAILS'}</span>
                </button>
              )}

              {onPayLater && !isReturningPayment && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={handlePayLaterClick}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-sm border border-[#78461B]/80 bg-[#050606] px-4 py-2.5 font-mono-tech text-[11px] tracking-[0.16em] text-[#B07D37] uppercase transition-colors hover:border-[#B07D37] hover:bg-[#78461B]/15 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {activeAction === 'later' ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>SAVING...</span>
                    </>
                  ) : (
                    <>
                      <Clock className="h-3.5 w-3.5" />
                      <span>I WILL PAY LATER</span>
                    </>
                  )}
                </button>
              )}
            </div>

            <p className="text-center font-mono-tech text-[10px] text-[#585855]">
              Submitting sets your payment to Under Review. All claims require manual admin
              verification and are never auto-verified.
            </p>
          </div>
        </form>
      </div>
    </section>
  );
};
