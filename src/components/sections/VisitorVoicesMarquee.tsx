"use client";

import React, { useState } from "react";
import { useReducedMotion } from "framer-motion";
import { Star, CheckCircle2, Pause, Play, MapPin } from "lucide-react";

interface VisitorReview {
  id: string;
  name: string;
  initials: string;
  location: string;
  monument: string;
  slotTag: string;
  date: string;
  rating: number;
  comment: string;
}

const VISITOR_REVIEWS: VisitorReview[] = [
  {
    id: "rev-1",
    name: "Siddharth & Meera Roy",
    initials: "SR",
    location: "Bengaluru, India",
    monument: "Taj Mahal",
    slotTag: "06:00 AM Sunrise Slot",
    date: "Nov 2026",
    rating: 5,
    comment:
      "Booked the 06:00 AM sunrise slot after checking the live occupancy forecast (25%). Gate verification with the QR pass took less than 5 minutes.",
  },
  {
    id: "rev-2",
    name: "Elena Rostova",
    initials: "ER",
    location: "Prague, Czech Republic",
    monument: "Ajanta & Ellora Caves",
    slotTag: "09:00 AM Morning Window",
    date: "Nov 2026",
    rating: 5,
    comment:
      "The hourly crowd chart helped us avoid the midday tour bus rush at Ellora. Clear entry timings and zero confusion at the foreign visitor counter.",
  },
  {
    id: "rev-3",
    name: "Harishankar Joshi",
    initials: "HJ",
    location: "Ahmedabad, India",
    monument: "Amer Fort & Palace",
    slotTag: "Family Pass · 4 Visitors",
    date: "Oct 2026",
    rating: 5,
    comment:
      "Reserved slots for my parents online with transparent tariff breakdown. Having the digital QR pass ready saved us from standing in the rampart ticket queue.",
  },
  {
    id: "rev-4",
    name: "Ananya Deshmukh",
    initials: "AD",
    location: "Pune, India",
    monument: "Qutub Minar Complex",
    slotTag: "07:30 AM Off-Peak",
    date: "Nov 2026",
    rating: 5,
    comment:
      "Live status showed Low occupancy (28%) and 4-minute wait time, which matched what we saw at the Mehrauli gate. Clean, fast mobile booking.",
  },
  {
    id: "rev-5",
    name: "Raghavendra Nair",
    initials: "RN",
    location: "Kochi, India",
    monument: "Red Fort (Lal Qila)",
    slotTag: "10:30 AM Slot",
    date: "Oct 2026",
    rating: 4,
    comment:
      "The 30-minute arrival buffer around our booked slot was super helpful when Delhi traffic delayed us slightly. Turnstile scan worked smoothly.",
  },
  {
    id: "rev-6",
    name: "Neha & Kabir Malhotra",
    initials: "NM",
    location: "Chandigarh, India",
    monument: "Hawa Mahal",
    slotTag: "09:00 AM Entry",
    date: "Nov 2026",
    rating: 5,
    comment:
      "Saw the Very High afternoon alert on the dashboard and shifted our Hawa Mahal visit to 9 AM. Walked right in without crowding on the narrow ramps.",
  },
];

function ReviewCard({ review }: { review: VisitorReview }) {
  return (
    <article className="w-[310px] sm:w-[365px] shrink-0 rounded-xl bg-white border border-[#E5E7EB] hover:border-[#C58A24]/50 p-5 flex flex-col justify-between gap-4 shadow-2xs hover:shadow-[0_12px_28px_-10px_rgba(17,24,39,0.12)] transition-all duration-200 select-none">
      {/* Top Meta: Stars + Verified Tag + Date */}
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div
            className="flex items-center gap-0.5"
            aria-label={`${review.rating} out of 5 stars`}
          >
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className={`w-3.5 h-3.5 ${
                  i < review.rating
                    ? "fill-[#C58A24] text-[#C58A24]"
                    : "text-slate-200"
                }`}
              />
            ))}
          </div>

          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-md">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
            Verified Pass · {review.date}
          </span>
        </div>

        {/* Review Copy */}
        <p className="text-xs sm:text-[13px] text-[#334155] leading-relaxed">
          &ldquo;{review.comment}&rdquo;
        </p>
      </div>

      {/* Bottom: Monument Tag + Author */}
      <div className="pt-3 border-t border-[#F1F5F9] space-y-2.5">
        <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#9A5D14] bg-[#FAF8F5] border border-[#E5E7EB]/80 px-2.5 py-1 rounded-md max-w-full truncate">
          <MapPin className="w-3 h-3 text-[#C58A24] shrink-0" />
          <span className="truncate">
            {review.monument} · {review.slotTag}
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-[#111827] text-[#FDE68A] flex items-center justify-center text-[11px] font-bold shrink-0">
            {review.initials}
          </div>
          <div className="min-w-0">
            <span className="font-semibold text-xs text-[#111827] block truncate">
              {review.name}
            </span>
            <span className="text-[11px] text-[#64748B] block truncate">
              {review.location}
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}

export const VisitorVoicesMarquee: React.FC = () => {
  const shouldReduceMotion = Boolean(useReducedMotion());
  const [isPaused, setIsPaused] = useState(false);

  // Duplicate list for seamless infinite horizontal loop
  const trackItems = [...VISITOR_REVIEWS, ...VISITOR_REVIEWS];

  return (
    <section
      aria-labelledby="visitor-voices-heading"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 overflow-hidden"
    >
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E5E7EB] pb-4">
        <div className="space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#C58A24] block">
            Traveler Voices
          </span>
          <h2
            id="visitor-voices-heading"
            className="font-serif text-3xl font-semibold tracking-tight text-[#111827]"
          >
            What Visitors Say
          </h2>
          <p className="text-xs sm:text-sm text-[#64748B]">
            Recent gate-entry feedback from explorers using timed monument slots.
          </p>
        </div>

        <div className="flex items-center gap-3 self-start sm:self-auto">
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#E5E7EB] text-xs font-medium text-[#111827]">
            <Star className="w-3.5 h-3.5 fill-[#C58A24] text-[#C58A24]" />
            <span className="font-semibold tabular-nums">4.9 / 5</span>
            <span className="text-[#64748B]">avg entry rating</span>
          </div>

          {!shouldReduceMotion && (
            <button
              type="button"
              onClick={() => setIsPaused((prev) => !prev)}
              aria-label={
                isPaused ? "Resume scrolling reviews" : "Pause scrolling reviews"
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-[#F8F5EE] border border-[#E5E7EB] text-xs font-medium text-[#475569] transition-colors cursor-pointer"
            >
              {isPaused ? (
                <>
                  <Play className="w-3.5 h-3.5 text-[#C58A24]" />
                  <span>Play</span>
                </>
              ) : (
                <>
                  <Pause className="w-3.5 h-3.5 text-[#64748B]" />
                  <span>Pause</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Horizontally Moving Marquee Track (pauses on hover or Pause button) */}
      {shouldReduceMotion ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {VISITOR_REVIEWS.slice(0, 3).map((review) => (
            <ReviewCard key={review.id} review={review} />
          ))}
        </div>
      ) : (
        <div
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          className="relative -mx-2 px-2 py-2 [mask-image:linear-gradient(to_right,transparent,black_5%,black_95%,transparent)]"
        >
          <style>{`
            @keyframes hg-marquee-scroll {
              0% { transform: translate3d(0%, 0, 0); }
              100% { transform: translate3d(-50%, 0, 0); }
            }
          `}</style>
          <div
            className="flex gap-5 w-max will-change-transform"
            style={{
              animation: "hg-marquee-scroll 38s linear infinite",
              animationPlayState: isPaused ? "paused" : "running",
            }}
          >
            {trackItems.map((review, idx) => (
              <ReviewCard key={`${review.id}-${idx}`} review={review} />
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
