import React, { useState } from 'react';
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
  'Open PhonePe or another supported UPI application.',
  'Scan the official QR code.',
  'Pay exactly ₹60.',
  'Return to the DEPATHON website.',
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

  const handlePasteUtr = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setUtr(text.trim());
        setUtrError(null);
      }
    } catch {
      // Clipboard API may be blocked in non-HTTPS or denied permissions; user can paste manually
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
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
    const cleaned = utr.trim();
    if (cleaned.length < 6) {
      setUtrError('Please enter your UPI Transaction Reference / UTR (at least 6 characters).');
      return;
    }
    setUtrError(null);
    await onCompletePayment({
      transactionReference: cleaned,
      screenshotDataUrl,
    });
  };

  return (
    <section aria-labelledby="payment-heading" className="space-y-6">
      <div className="space-y-2 text-center">
        <p className="font-mono-tech text-[11px] tracking-[0.26em] text-[#B07D37] uppercase">
          STEP 03 // PHONEPE UPI GATEWAY
        </p>
        <h2
          id="payment-heading"
          className="font-display text-xl font-semibold tracking-[0.14em] text-[#DBD8CC] uppercase sm:text-2xl"
        >
          COMPLETE YOUR REGISTRATION PAYMENT
        </h2>
      </div>

      {existingRejectionReason && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-sm border border-rose-500/50 bg-rose-950/35 p-4 text-xs text-rose-200"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
          <div>
            <p className="font-mono-tech font-medium tracking-wider text-rose-300 uppercase">
              PREVIOUS PAYMENT REJECTED
            </p>
            <p className="mt-1 text-rose-200/90">Reason: {existingRejectionReason}</p>
            <p className="mt-1 text-rose-200/70">
              Please complete the ₹60 payment and submit a valid Transaction Reference / UTR below.
            </p>
          </div>
        </div>
      )}

      {/* Fee Banner */}
      <div className="flex flex-col items-center justify-between gap-3 rounded-sm border border-[#78461B]/60 bg-gradient-to-r from-[#050606] via-[#152416]/75 to-[#050606] px-5 py-4 sm:flex-row">
        <div>
          <span className="font-mono-tech text-[10px] tracking-[0.24em] text-[#B07D37] uppercase">
            REGISTRATION FEE
          </span>
          <p className="mt-0.5 font-display text-2xl font-bold tracking-[0.12em] text-[#04FC9D]">
            ₹60 ONLY
          </p>
        </div>
        <div className="text-center sm:text-right">
          <p className="font-mono-tech text-xs font-medium tracking-[0.18em] text-[#DBD8CC] uppercase">
            ₹60 TOTAL PER TEAM.
          </p>
          <p className="mt-0.5 text-xs text-[#DBD8CC]/65">
            Flat fee regardless of 1–4 participants
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Official PhonePe QR Code (never cropped or distorted) */}
        <div className="flex flex-col items-center justify-between rounded-sm border border-[#1D761C]/50 bg-[#050606]/85 p-5 backdrop-blur-xl lg:col-span-5">
          <div className="w-full text-center">
            <span className="inline-flex items-center gap-1.5 rounded-sm border border-[#07C894]/40 bg-[#152416]/70 px-3 py-1 font-mono-tech text-[10px] tracking-[0.2em] text-[#04FC9D] uppercase">
              <ShieldCheck className="h-3.5 w-3.5" />
              Scan &amp; Pay Using PhonePe
            </span>
          </div>

          <div className="my-5 flex w-full items-center justify-center rounded-sm border border-[#585855]/35 bg-[#090A08] p-3">
            <img
              src="/images/phonepe-qr.jpg"
              alt="Official DEPATHON PhonePe QR Code for ₹60 registration fee"
              className="max-h-[360px] w-full rounded-sm object-contain"
            />
          </div>

          <p className="text-center font-mono-tech text-[11px] tracking-wider text-[#DBD8CC]/70">
            Verify amount is <span className="text-[#04FC9D]">₹60</span> before confirming in your
            UPI app.
          </p>
        </div>

        {/* Right: Instructions + UTR + Screenshot Upload */}
        <form
          onSubmit={handleSubmitPayment}
          className="flex flex-col justify-between space-y-5 rounded-sm border border-[#585855]/45 bg-[#050606]/85 p-5 backdrop-blur-xl sm:p-6 lg:col-span-7"
        >
          <div className="space-y-5">
            {/* 4 Numbered Instructions */}
            <div className="space-y-2.5">
              <h3 className="font-mono-tech text-[11px] tracking-[0.22em] text-[#B07D37] uppercase">
                PAYMENT INSTRUCTIONS
              </h3>
              <ol className="space-y-2">
                {INSTRUCTIONS.map((text, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 rounded-sm border border-[#585855]/25 bg-[#152416]/25 px-3.5 py-2.5 text-xs text-[#DBD8CC]/90"
                  >
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-sm border border-[#07C894]/50 bg-[#050606] font-mono-tech text-[10px] text-[#04FC9D]">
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
                  onClick={handlePasteUtr}
                  className="inline-flex items-center gap-1 font-mono-tech text-[10px] tracking-[0.14em] text-[#07C894] uppercase transition-colors hover:text-[#04FC9D]"
                >
                  <ClipboardPaste className="h-3 w-3" />
                  Paste UTR
                </button>
              </div>
              <input
                id="utr-input"
                type="text"
                value={utr}
                onChange={(e) => {
                  setUtr(e.target.value);
                  if (utrError) setUtrError(null);
                }}
                placeholder="e.g. 412345678901 or T2604..."
                className={`w-full rounded-sm border bg-[#050606] px-3.5 py-2.5 font-mono-tech text-sm text-[#DBD8CC] placeholder-[#585855] transition-colors focus:outline-none ${
                  utrError
                    ? 'border-rose-500/70 focus:border-rose-400'
                    : 'border-[#585855]/55 focus:border-[#04FC9D]'
                }`}
              />
              {utrError ? (
                <p className="font-mono-tech text-[11px] text-rose-400">{utrError}</p>
              ) : (
                <p className="font-mono-tech text-[10px] text-[#585855]">
                  Find the 12-digit UTR / Transaction ID in your PhonePe payment history.
                </p>
              )}
            </div>

            {/* Optional Screenshot Upload */}
            <div className="space-y-2">
              <label className="block font-mono-tech text-[11px] tracking-[0.16em] text-[#DBD8CC]/85 uppercase">
                Payment Screenshot <span className="text-[#585855]">(Optional)</span>
              </label>

              {!screenshotDataUrl ? (
                <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-sm border border-dashed border-[#585855]/60 bg-[#050606]/70 px-4 py-5 text-center transition-colors hover:border-[#07C894]/70 hover:bg-[#152416]/25">
                  <ImagePlus className="h-5 w-5 text-[#B07D37]" />
                  <span className="font-mono-tech text-xs text-[#DBD8CC]/80">
                    Click to attach payment screenshot
                  </span>
                  <span className="font-mono-tech text-[10px] text-[#585855]">
                    PNG, JPG, WEBP up to 4 MB
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="sr-only"
                  />
                </label>
              ) : (
                <div className="relative flex items-center gap-3 rounded-sm border border-[#1D761C]/60 bg-[#152416]/30 p-3">
                  <img
                    src={screenshotDataUrl}
                    alt="Uploaded payment screenshot preview"
                    className="h-16 w-16 rounded-sm border border-[#585855]/40 object-contain bg-[#050606]"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-mono-tech text-xs text-[#04FC9D]">
                      {screenshotName ?? 'Screenshot attached'}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#DBD8CC]/65">
                      Ready to submit for admin verification
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setScreenshotDataUrl(undefined);
                      setScreenshotName(null);
                    }}
                    aria-label="Remove screenshot"
                    className="rounded-sm border border-[#585855]/50 p-1.5 text-[#DBD8CC]/70 hover:border-rose-400 hover:text-rose-400"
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
              className="rounded-sm border border-rose-500/50 bg-rose-950/30 px-3.5 py-2.5 font-mono-tech text-xs text-rose-300"
            >
              {errorMessage}
            </div>
          )}

          {/* Action Buttons */}
          <div className="space-y-3 border-t border-[#585855]/25 pt-4">
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-sm border border-[#07C894]/80 bg-gradient-to-r from-[#152416] via-[#1D761C]/85 to-[#152416] px-6 py-3 font-mono-tech text-xs font-medium tracking-[0.18em] text-[#04FC9D] uppercase shadow-[0_0_24px_rgba(7,200,148,0.2)] transition-all hover:border-[#04FC9D] hover:shadow-[0_0_32px_rgba(4,252,157,0.3)] disabled:cursor-not-allowed disabled:opacity-55"
            >
              {isSubmitting ? (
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
                  disabled={isSubmitting}
                  onClick={onBack}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-sm border border-[#585855]/60 bg-[#050606] px-4 py-2.5 font-mono-tech text-[11px] tracking-[0.16em] text-[#DBD8CC] uppercase transition-colors hover:border-[#B07D37] hover:text-[#B07D37] disabled:opacity-50"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>{isReturningPayment ? 'BACK TO PROFILE' : 'BACK TO SUMMARY'}</span>
                </button>
              )}

              {onPayLater && !isReturningPayment && (
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={onPayLater}
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-sm border border-[#78461B]/70 bg-[#050606] px-4 py-2.5 font-mono-tech text-[11px] tracking-[0.16em] text-[#B07D37] uppercase transition-colors hover:border-[#B07D37] hover:bg-[#78461B]/15 disabled:opacity-50"
                >
                  <Clock className="h-3.5 w-3.5" />
                  <span>I WILL PAY LATER</span>
                </button>
              )}
            </div>

            <p className="text-center font-mono-tech text-[10px] text-[#585855]">
              All payments undergo manual admin verification. Never auto-verified.
            </p>
          </div>
        </form>
      </div>
    </section>
  );
};
