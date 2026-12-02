"use client";

import React, { useState, useEffect, useMemo } from "react";
import QRCode from "qrcode";
import { Booking } from "@/types";
import { Button } from "@/components/ui/Button";
import { formatCurrency, formatDate } from "@/lib/utils/formatters";
import { TurnstileScannerModal } from "@/components/crowd/TurnstileScannerModal";
import {
  CheckCircle2,
  QrCode,
  RefreshCw,
  Download,
  ShieldCheck,
  Printer,
  Sparkles,
  Lock,
} from "lucide-react";

interface BookingVoucherPassProps {
  booking: Booking;
  onBookAnother: () => void;
}

const THREE_HOURS_MS = 3 * 60 * 60 * 1000;

export const BookingVoucherPass: React.FC<BookingVoucherPassProps> = ({
  booking,
  onBookAnother,
}) => {
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [qrToken, setQrToken] = useState<string>(
    () => `${booking.booking_reference}-${Date.now().toString(36).toUpperCase()}`
  );

  // 3-Hour QR Expiration State
  const initialIssuedMs = useMemo(() => {
    if (booking.qr_issued_at) {
      return new Date(booking.qr_issued_at).getTime();
    }
    return Date.now();
  }, [booking.qr_issued_at]);

  const [issuedTimestampMs, setIssuedTimestampMs] = useState<number>(initialIssuedMs);
  const [expiresTimestampMs, setExpiresTimestampMs] = useState<number>(
    initialIssuedMs + THREE_HOURS_MS
  );
  const [remainingSeconds, setRemainingSeconds] = useState<number>(() =>
    Math.max(0, Math.floor((initialIssuedMs + THREE_HOURS_MS - Date.now()) / 1000))
  );
  const [isExpired, setIsExpired] = useState<boolean>(() =>
    Date.now() >= initialIssuedMs + THREE_HOURS_MS
  );

  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [isScannerOpen, setIsScannerOpen] = useState<boolean>(false);
  const [scanNotice, setScanNotice] = useState<string | null>(null);

  // Live 1-second countdown ticker for 3-hour expiration
  useEffect(() => {
    const updateTicker = () => {
      const now = Date.now();
      const diffMs = expiresTimestampMs - now;
      if (diffMs <= 0) {
        setRemainingSeconds(0);
        setIsExpired(true);
      } else {
        setRemainingSeconds(Math.floor(diffMs / 1000));
        setIsExpired(false);
      }
    };

    updateTicker();
    const interval = setInterval(updateTicker, 1000);
    return () => clearInterval(interval);
  }, [expiresTimestampMs]);

  // Format remaining time nicely
  const formatCountdown = (totalSecs: number) => {
    if (totalSecs <= 0) return "00h 00m 00s (Expired)";
    const h = Math.floor(totalSecs / 3600);
    const m = Math.floor((totalSecs % 3600) / 60);
    const s = totalSecs % 60;
    return `${h}h ${m.toString().padStart(2, "0")}m ${s.toString().padStart(2, "0")}s`;
  };

  const formattedExpiryTime = useMemo(() => {
    return new Date(expiresTimestampMs).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  }, [expiresTimestampMs]);

  const formattedIssuedTime = useMemo(() => {
    return new Date(issuedTimestampMs).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  }, [issuedTimestampMs]);

  // Function to generate high-resolution dynamic QR Code
  const generateQRCode = async (
    currentToken: string,
    issuedMs: number,
    expiresMs: number
  ) => {
    try {
      setIsGenerating(true);
      // Construct official ticket validation payload with strict 3-hour expiration
      const qrPayload = JSON.stringify({
        ref: booking.booking_reference,
        token: currentToken,
        monument: booking.destination_name,
        date: booking.visit_date,
        slot: booking.slot_label,
        lead: booking.visitor_lead_name,
        count: booking.total_visitors,
        issued_at: new Date(issuedMs).toISOString(),
        expires_at: new Date(expiresMs).toISOString(),
        validity_window: "3 Hours",
        verifiedBy: "ASI_TURNSTILE_INFORMATICS_DIRECTORATE",
      });

      const url = await QRCode.toDataURL(qrPayload, {
        width: 320,
        margin: 2,
        color: {
          dark: isExpired ? "#475569" : "#0F172A", // Slate if expired, Deep Slate otherwise
          light: "#FFFFFF",
        },
        errorCorrectionLevel: "H",
      });

      setQrDataUrl(url);
    } catch (err) {
      console.error("Failed to generate QR Code:", err);
    } finally {
      setIsGenerating(false);
    }
  };

  // Generate on initial render and when token or timestamps change
  useEffect(() => {
    generateQRCode(qrToken, issuedTimestampMs, expiresTimestampMs);
  }, [booking.booking_reference, qrToken, issuedTimestampMs, expiresTimestampMs]);

  // Handle dynamic QR Code regeneration (resets 3-hour validity timer)
  const handleRegenerateQR = async () => {
    const now = Date.now();
    const newExpires = now + THREE_HOURS_MS;
    const newToken = `${booking.booking_reference}-${Math.random().toString(36).substring(2, 8).toUpperCase()}-${now.toString(36).toUpperCase()}`;

    // Sync with backend turnstile registry
    try {
      await fetch("/api/crowd/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "refresh",
          ticket_reference: booking.booking_reference,
          qr_issued_timestamp_ms: now,
        }),
      });
    } catch (e) {
      console.warn("Failed to sync ticket refresh with server:", e);
    }

    setQrToken(newToken);
    setIssuedTimestampMs(now);
    setExpiresTimestampMs(newExpires);
    setRemainingSeconds(Math.floor(THREE_HOURS_MS / 1000));
    setIsExpired(false);
    generateQRCode(newToken, now, newExpires);

    setScanNotice("✅ Fresh 3-Hour Gate Pass Generated & Validated!");
    setTimeout(() => setScanNotice(null), 4000);
  };

  // Download QR Code image
  const handleDownloadQR = () => {
    if (!qrDataUrl) return;
    const link = document.createElement("a");
    link.href = qrDataUrl;
    link.download = `HeritageGuard-${booking.booking_reference}-QR.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      {/* Print-only stylesheet: hides site chrome & guarantees 1-page PDF */}
      <style>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 12mm;
          }
          header,
          footer,
          nav[aria-label="Breadcrumb"],
          .no-print {
            display: none !important;
          }
          body {
            background: #ffffff !important;
          }
          .hg-printable-ticket {
            box-shadow: none !important;
            border: 1px solid #cbd5e1 !important;
            break-inside: avoid !important;
            page-break-inside: avoid !important;
            margin: 0 auto !important;
            max-width: 100% !important;
          }
        }
      `}</style>

      {/* Notice Banner if regenerated */}
      {scanNotice && (
        <div className="no-print px-4 py-2.5 bg-emerald-50 text-emerald-900 border border-emerald-200 rounded-lg text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{scanNotice}</span>
        </div>
      )}

      {/* Sleek Real-World 1-Page Boarding-Pass Ticket */}
      <article className="hg-printable-ticket bg-white border border-[#E5E7EB] rounded-xl shadow-md overflow-hidden">
        {/* Top Authority Header Strip */}
        <div className="bg-[#0F172A] text-white px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-4 h-4 text-[#E5B55C] shrink-0" />
            <div>
              <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#E5B55C] block leading-none">
                Archaeological Survey of India &bull; Turnstile Pass
              </span>
              <span className="font-serif text-base font-semibold text-white block mt-1 leading-tight">
                {booking.destination_name}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 self-start sm:self-auto">
            <div className="text-left sm:text-right">
              <span className="text-[10px] uppercase tracking-wider text-slate-400 block leading-none">
                Booking Reference
              </span>
              <span className="font-mono text-sm font-bold text-white tracking-wider">
                {booking.booking_reference}
              </span>
            </div>

            {isExpired ? (
              <span className="px-2.5 py-1 text-[11px] font-mono font-bold rounded-md bg-rose-600 text-white">
                EXPIRED
              </span>
            ) : (
              <span className="px-2.5 py-1 text-[11px] font-mono font-bold rounded-md bg-emerald-600 text-white tabular-nums">
                {formatCountdown(remainingSeconds)}
              </span>
            )}
          </div>
        </div>

        {/* Main 2-Column Pass Body */}
        <div className="grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-dashed divide-[#CBD5E1]">
          {/* Left (7 Cols): Visit, Payment & Visitor Manifest */}
          <div className="md:col-span-7 p-5 space-y-4">
            {/* Key Visit Strip */}
            <dl className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-3 text-xs border-b border-[#F1F5F9] pb-4">
              <div>
                <dt className="text-[10px] uppercase tracking-wider text-[#64748B] font-semibold">
                  Date of Visit
                </dt>
                <dd className="font-semibold text-[#111827] mt-0.5 tabular-nums">
                  {formatDate(booking.visit_date)}
                </dd>
              </div>

              <div className="col-span-1 sm:col-span-2">
                <dt className="text-[10px] uppercase tracking-wider text-[#64748B] font-semibold">
                  Time Slot
                </dt>
                <dd className="font-semibold text-[#111827] mt-0.5">
                  {booking.slot_label}
                </dd>
              </div>

              <div>
                <dt className="text-[10px] uppercase tracking-wider text-[#64748B] font-semibold">
                  Lead Visitor
                </dt>
                <dd className="font-semibold text-[#111827] mt-0.5 truncate">
                  {booking.visitor_lead_name}
                </dd>
              </div>

              <div>
                <dt className="text-[10px] uppercase tracking-wider text-[#64748B] font-semibold">
                  Total Visitors
                </dt>
                <dd className="font-semibold text-[#111827] mt-0.5 tabular-nums">
                  {booking.total_visitors}{" "}
                  {booking.total_visitors === 1 ? "Person" : "Persons"}
                </dd>
              </div>

              <div>
                <dt className="text-[10px] uppercase tracking-wider text-[#64748B] font-semibold">
                  Total Paid
                </dt>
                <dd className="font-semibold text-emerald-700 mt-0.5 tabular-nums">
                  {formatCurrency(booking.total_amount)} &bull; Paid
                </dd>
              </div>

              <div className="col-span-2 sm:col-span-3 flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px] text-[#64748B]">
                <span>
                  Email: <strong className="text-[#111827]">{booking.contact_email}</strong>
                </span>
                {booking.payment_id && (
                  <span className="font-mono truncate max-w-[230px]" title={booking.payment_id}>
                    Ref: {booking.payment_id}
                  </span>
                )}
              </div>
            </dl>

            {/* Compact Registered Visitors Table */}
            {booking.visitors && booking.visitors.length > 0 && (
              <div className="space-y-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] block">
                  Registered Visitors ({booking.visitors.length})
                </span>
                <div className="border border-[#E5E7EB] rounded-lg divide-y divide-[#F1F5F9] bg-[#FAF8F5]/60">
                  {booking.visitors.map((vis, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between gap-2 px-3 py-1.5 text-xs"
                    >
                      <span className="font-medium text-[#111827] truncate">
                        {idx + 1}. {vis.full_name}{" "}
                        <span className="text-[#64748B] font-normal">
                          ({vis.age} yrs)
                        </span>
                      </span>
                      <span className="text-[11px] text-[#475569] shrink-0">
                        {vis.category_name}
                        {vis.id_proof_type ? ` · ${vis.id_proof_type}` : ""}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Compact Gate Rule */}
            <p className="text-[11px] text-[#64748B] leading-relaxed pt-1">
              Present this pass &amp; original photo ID at the entry turnstile within a 30-minute slot buffer. QR pass expires strictly 3 hours after issuance ({formattedIssuedTime} &ndash; {formattedExpiryTime}).
            </p>
          </div>

          {/* Right (5 Cols): Scannable QR Stub */}
          <div className="md:col-span-5 p-5 bg-[#FAF8F5]/70 flex flex-col items-center justify-between gap-3 text-center">
            <div className="space-y-0.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#9A5D14] block">
                Turnstile Entry QR
              </span>
              <p className="text-[11px] font-mono text-[#64748B]">
                {isExpired
                  ? `Expired at ${formattedExpiryTime}`
                  : `Valid until ${formattedExpiryTime}`}
              </p>
            </div>

            <div className="relative p-2.5 bg-white rounded-xl border border-[#E5E7EB] shadow-2xs">
              {qrDataUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={qrDataUrl}
                  alt={`Turnstile Entry QR Code for ${booking.booking_reference}`}
                  className={`w-36 h-36 object-contain ${
                    isExpired ? "grayscale opacity-25 blur-[1px]" : ""
                  }`}
                />
              ) : (
                <div className="w-36 h-36 flex items-center justify-center bg-slate-100 text-slate-400 rounded-lg">
                  <RefreshCw className="w-6 h-6 animate-spin text-[#C58A24]" />
                </div>
              )}

              {isExpired && (
                <div className="absolute inset-0 m-2 rounded-lg bg-slate-950/80 flex flex-col items-center justify-center text-white p-2 text-center space-y-1.5">
                  <Lock className="w-4 h-4 text-rose-400" />
                  <span className="font-mono font-bold text-[10px] tracking-wider text-rose-300 uppercase">
                    QR EXPIRED
                  </span>
                  <button
                    type="button"
                    onClick={handleRegenerateQR}
                    className="no-print px-2.5 py-1 bg-[#C58A24] text-white font-semibold text-[10px] rounded cursor-pointer"
                  >
                    Renew 3h
                  </button>
                </div>
              )}
            </div>

            <p className="text-[10px] font-mono text-[#64748B]">
              Token: {qrToken.slice(0, 18)}...
            </p>

            {/* Compact QR Actions (hidden when printing PDF) */}
            <div className="no-print flex flex-wrap items-center justify-center gap-1.5 w-full">
              <button
                type="button"
                onClick={handleRegenerateQR}
                disabled={isGenerating}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-[#E5E7EB] hover:border-[#C58A24]/50 text-[#111827] text-[11px] font-semibold cursor-pointer"
              >
                <RefreshCw
                  className={`w-3 h-3 text-[#C58A24] ${
                    isGenerating ? "animate-spin" : ""
                  }`}
                />
                <span>Renew QR</span>
              </button>

              <button
                type="button"
                onClick={handleDownloadQR}
                disabled={isExpired}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-[#E5E7EB] hover:bg-slate-50 text-[#111827] text-[11px] font-semibold disabled:opacity-50 cursor-pointer"
              >
                <Download className="w-3 h-3 text-[#64748B]" />
                <span>Save QR</span>
              </button>

              <button
                type="button"
                onClick={() => setIsScannerOpen(true)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#111827] hover:bg-[#1E293B] text-white text-[11px] font-semibold cursor-pointer"
              >
                <QrCode className="w-3 h-3 text-[#E5B55C]" />
                <span>Test Scan</span>
              </button>
            </div>
          </div>
        </div>
      </article>

      {/* Bottom Action Bar (hidden when printing PDF) */}
      <div className="no-print flex flex-col sm:flex-row items-center gap-3">
        <Button
          variant="outline"
          className="w-full sm:w-1/2"
          onClick={() => window.print()}
        >
          <Printer className="w-4 h-4 mr-1.5 text-[#475569]" />
          Print / Save 1-Page PDF Pass
        </Button>
        <Button
          variant="primary"
          className="w-full sm:w-1/2 bg-[#111827] hover:bg-[#1E293B] text-white"
          onClick={onBookAnother}
        >
          <Sparkles className="w-4 h-4 mr-1.5 text-[#E5B55C]" />
          Book Another Visit
        </Button>
      </div>

      {/* Interactive Turnstile Simulator Modal */}
      {isScannerOpen && (
        <TurnstileScannerModal
          isOpen={isScannerOpen}
          onClose={() => setIsScannerOpen(false)}
          destinationId={booking.destination_id || ""}
          destinationName={booking.destination_name || "Heritage Monument"}
          initialTicketRef={booking.booking_reference}
          onScanCompleted={() => {
            setScanNotice(
              `Successfully scanned at ${booking.destination_name || "Monument"} turnstile!`
            );
            setTimeout(() => setScanNotice(null), 4000);
          }}
        />
      )}
    </div>
  );
};
