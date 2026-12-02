"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Clock,
  CheckCircle2,
  ShieldCheck,
} from "lucide-react";

interface WorkflowStep {
  step: string;
  id: string;
  title: string;
  desc: string;
  ctaLabel: string;
  ctaHref: string;
}

const STEPS: WorkflowStep[] = [
  {
    step: "01",
    id: "discover",
    title: "Discover & Learn",
    desc: "Explore verified architectural history, monument timings, and official visitor guidelines.",
    ctaLabel: "Browse Monument Guides",
    ctaHref: "/destinations",
  },
  {
    step: "02",
    id: "crowd",
    title: "Check Crowd Status",
    desc: "Inspect live and forecasted visitor densities to discover peaceful visiting hours.",
    ctaLabel: "Open Crowd Monitor",
    ctaHref: "/crowd-status",
  },
  {
    step: "03",
    id: "reserve",
    title: "Reserve Time Slot",
    desc: "Choose a capacity-governed visiting slot with transparent government-approved tariffs.",
    ctaLabel: "Reserve Entry Slot",
    ctaHref: "/tickets",
  },
  {
    step: "04",
    id: "entry",
    title: "Fast-Track Entry",
    desc: "Present your digital verification pass at turnstiles for instant admission without ticket lines.",
    ctaLabel: "View Visitor Dashboard",
    ctaHref: "/dashboard",
  },
];

function StepCustomIcon({ id, active }: { id: string; active: boolean }) {
  const bgFill = active ? "#111827" : "#FAF8F5";
  const borderStroke = active ? "#C58A24" : "#E5E7EB";
  const primaryStroke = active ? "#F8FAFC" : "#334155";
  const accentStroke = active ? "#E5B55C" : "#C58A24";

  if (id === "discover") {
    return (
      <svg
        viewBox="0 0 40 40"
        className="w-10 h-10 shrink-0 transition-transform duration-200 group-hover:scale-105"
        fill="none"
        aria-hidden="true"
      >
        <rect
          x="1.5"
          y="1.5"
          width="37"
          height="37"
          rx="10"
          fill={bgFill}
          stroke={borderStroke}
          strokeWidth="1.2"
        />
        {/* Heritage Arch & Compass Rose */}
        <path
          d="M12.5 28V19C12.5 15.5 16 13 20 11C24 13 27.5 15.5 27.5 19V28"
          stroke={primaryStroke}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <polygon
          points="20,15.5 22.4,20.5 20,25.5 17.6,20.5"
          stroke={accentStroke}
          strokeWidth="1.4"
          strokeLinejoin="round"
          fill={active ? "rgba(229,181,92,0.18)" : "rgba(197,138,36,0.1)"}
        />
        <circle cx="20" cy="20.5" r="1.2" fill={accentStroke} />
      </svg>
    );
  }

  if (id === "crowd") {
    return (
      <svg
        viewBox="0 0 40 40"
        className="w-10 h-10 shrink-0 transition-transform duration-200 group-hover:scale-105"
        fill="none"
        aria-hidden="true"
      >
        <rect
          x="1.5"
          y="1.5"
          width="37"
          height="37"
          rx="10"
          fill={bgFill}
          stroke={borderStroke}
          strokeWidth="1.2"
        />
        {/* Telemetry Baseline + Live Density Wave */}
        <line
          x1="10"
          y1="26.5"
          x2="30"
          y2="26.5"
          stroke={primaryStroke}
          strokeOpacity="0.35"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <path
          d="M10.5 24C13 24 14 16.5 17 16.5C20 16.5 20.5 23 23 23C25.5 23 26.5 14 29.5 14"
          stroke={accentStroke}
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="29.5" cy="14" r="2.2" fill={accentStroke} />
        <circle
          cx="17"
          cy="16.5"
          r="1.8"
          fill={bgFill}
          stroke={primaryStroke}
          strokeWidth="1.4"
        />
      </svg>
    );
  }

  if (id === "reserve") {
    return (
      <svg
        viewBox="0 0 40 40"
        className="w-10 h-10 shrink-0 transition-transform duration-200 group-hover:scale-105"
        fill="none"
        aria-hidden="true"
      >
        <rect
          x="1.5"
          y="1.5"
          width="37"
          height="37"
          rx="10"
          fill={bgFill}
          stroke={borderStroke}
          strokeWidth="1.2"
        />
        {/* Calendar Frame + Reserved Time Window */}
        <rect
          x="11"
          y="13"
          width="18"
          height="16"
          rx="3"
          stroke={primaryStroke}
          strokeWidth="1.5"
        />
        <line
          x1="11"
          y1="18"
          x2="29"
          y2="18"
          stroke={primaryStroke}
          strokeWidth="1.3"
        />
        <line
          x1="15.5"
          y1="10.5"
          x2="15.5"
          y2="14.5"
          stroke={accentStroke}
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <line
          x1="24.5"
          y1="10.5"
          x2="24.5"
          y2="14.5"
          stroke={accentStroke}
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <path
          d="M16 23.2L18.7 25.8L24.2 20.5"
          stroke={accentStroke}
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 40 40"
      className="w-10 h-10 shrink-0 transition-transform duration-200 group-hover:scale-105"
      fill="none"
      aria-hidden="true"
    >
      <rect
        x="1.5"
        y="1.5"
        width="37"
        height="37"
        rx="10"
        fill={bgFill}
        stroke={borderStroke}
        strokeWidth="1.2"
      />
      {/* Digital QR Gate Pass & Fast-Track Scan Line */}
      <rect
        x="12"
        y="12"
        width="6"
        height="6"
        rx="1.2"
        stroke={primaryStroke}
        strokeWidth="1.5"
      />
      <rect
        x="22"
        y="12"
        width="6"
        height="6"
        rx="1.2"
        stroke={primaryStroke}
        strokeWidth="1.5"
      />
      <rect
        x="12"
        y="22"
        width="6"
        height="6"
        rx="1.2"
        stroke={primaryStroke}
        strokeWidth="1.5"
      />
      <path
        d="M22.5 22.5H27.5M25 22.5V27.5"
        stroke={accentStroke}
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <line
        x1="9.5"
        y1="20"
        x2="30.5"
        y2="20"
        stroke={accentStroke}
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

function StepPreviewPanel({ stepId }: { stepId: string }) {
  if (stepId === "discover") {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-[#F1F5F9] pb-3">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#C58A24] block">
              Verified Site Dossier
            </span>
            <h4 className="font-serif text-lg font-semibold text-[#111827]">
              Taj Mahal · Agra
            </h4>
          </div>
          <span className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-[#F8F5EE] text-[#9A5D14] border border-[#C58A24]/30">
            UNESCO World Heritage
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="p-3 rounded-lg bg-[#FAF8F5] border border-[#E5E7EB]">
            <span className="text-[10px] text-[#64748B] block">Visiting Hours</span>
            <span className="font-semibold text-[#111827] mt-0.5 block">
              06:00 AM – 06:30 PM
            </span>
          </div>
          <div className="p-3 rounded-lg bg-[#FAF8F5] border border-[#E5E7EB]">
            <span className="text-[10px] text-[#64748B] block">Weekly Closure</span>
            <span className="font-semibold text-rose-700 mt-0.5 block">
              Closed Fridays
            </span>
          </div>
          <div className="p-3 rounded-lg bg-[#FAF8F5] border border-[#E5E7EB]">
            <span className="text-[10px] text-[#64748B] block">Indian Citizen</span>
            <span className="font-semibold text-[#111827] mt-0.5 block">
              ₹50 (+₹200 Mausoleum)
            </span>
          </div>
          <div className="p-3 rounded-lg bg-[#FAF8F5] border border-[#E5E7EB]">
            <span className="text-[10px] text-[#64748B] block">Foreign National</span>
            <span className="font-semibold text-[#111827] mt-0.5 block">
              ₹1,100 (+₹200 Mausoleum)
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 text-[11px] text-[#475569] pt-1">
          <ShieldCheck className="w-4 h-4 text-[#C58A24] shrink-0" />
          <span>Tripods, drones, and food items restricted inside main plinth.</span>
        </div>
      </div>
    );
  }

  if (stepId === "crowd") {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-[#F1F5F9] pb-3">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#C58A24] block">
              Hourly Density Curve
            </span>
            <h4 className="font-serif text-lg font-semibold text-[#111827]">
              Best Window: 06:00 – 08:30 AM
            </h4>
          </div>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
            25% Low
          </span>
        </div>

        <div className="p-3.5 rounded-lg bg-[#FAF8F5] border border-[#E5E7EB] space-y-2">
          <svg
            viewBox="0 0 280 80"
            className="w-full h-24 overflow-visible"
            aria-label="Sample hourly crowd forecast curve"
          >
            <defs>
              <linearGradient id="hg-step-curve" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#C58A24" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#C58A24" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d="M0 64 C 45 58, 70 28, 120 18 C 165 10, 200 22, 240 48 L 280 62 L 280 80 L 0 80 Z"
              fill="url(#hg-step-curve)"
            />
            <path
              d="M0 64 C 45 58, 70 28, 120 18 C 165 10, 200 22, 240 48 L 280 62"
              fill="none"
              stroke="#C58A24"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
            <circle cx="28" cy="59" r="4" fill="#059669" />
            <circle cx="135" cy="15" r="4" fill="#DC2626" />
          </svg>
          <div className="flex items-center justify-between text-[10px] text-[#64748B] font-medium">
            <span className="text-emerald-700 font-semibold">06:00 AM · Calm (25%)</span>
            <span className="text-red-700 font-semibold">12:00 PM · Peak (88%)</span>
            <span>06:00 PM · Falling</span>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs pt-1 text-[#475569]">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-[#C58A24]" />
            Morning wait: <strong className="text-[#111827]">4 mins</strong>
          </span>
          <span>
            Midday wait: <strong className="text-rose-700">35+ mins</strong>
          </span>
        </div>
      </div>
    );
  }

  if (stepId === "reserve") {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between border-b border-[#F1F5F9] pb-3">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#C58A24] block">
              Capacity-Governed Window
            </span>
            <h4 className="font-serif text-lg font-semibold text-[#111827]">
              Select Arrival Slot
            </h4>
          </div>
          <span className="text-xs font-semibold text-[#111827]">2 Visitors</span>
        </div>

        <div className="space-y-2 text-xs">
          <div className="flex items-center justify-between p-3 rounded-lg bg-[#F8F5EE] border border-[#C58A24]/50">
            <div>
              <span className="font-semibold text-[#111827] block">
                06:00 AM – 08:30 AM
              </span>
              <span className="text-[11px] text-emerald-700 font-medium">
                Recommended · 410 slots remaining
              </span>
            </div>
            <CheckCircle2 className="w-4 h-4 text-[#C58A24] shrink-0" />
          </div>

          <div className="flex items-center justify-between p-3 rounded-lg bg-[#FAF8F5] border border-[#E5E7EB]">
            <div>
              <span className="font-semibold text-[#111827] block">
                09:00 AM – 12:00 PM
              </span>
              <span className="text-[11px] text-amber-700 font-medium">
                Moderate · 142 slots remaining
              </span>
            </div>
            <span className="text-[11px] font-semibold text-[#64748B]">₹50 / pass</span>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-[#F1F5F9] text-xs">
          <span className="text-[#64748B]">Government-approved tariff</span>
          <span className="font-serif text-base font-bold text-[#111827]">
            Total ₹100.00
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between border-b border-[#F1F5F9] pb-3">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 block">
            Confirmed Entry Pass
          </span>
          <h4 className="font-serif text-lg font-semibold text-[#111827]">
            HG-2026-48291
          </h4>
        </div>
        <span className="px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200">
          3h QR Active
        </span>
      </div>

      <div className="flex items-center gap-4 p-3.5 rounded-lg bg-[#FAF8F5] border border-[#E5E7EB]">
        {/* Crisp Vector QR Representation */}
        <div className="w-16 h-16 rounded-lg bg-white border border-[#E5E7EB] p-1.5 shrink-0 flex items-center justify-center">
          <svg viewBox="0 0 24 24" className="w-full h-full text-[#111827]" fill="currentColor">
            <path d="M3 3h7v7H3V3zm2 2v3h3V5H5zm9-2h7v7h-7V3zm2 2v3h3V5h-3zM3 14h7v7H3v-7zm2 2v3h3v-3H5zm11-2h2v2h-2v-2zm3 0h2v2h-2v-2zm-3 3h2v2h-2v-2zm3 3h2v1h-2v-1zm-6 0h3v1h-3v-1zm3-3h2v2h-2v-2z" />
          </svg>
        </div>
        <div className="space-y-1 text-xs min-w-0">
          <p className="font-semibold text-[#111827] truncate">
            Taj Mahal · East Gate Turnstile
          </p>
          <p className="text-[11px] text-[#64748B]">
            06:00 AM Slot · 30-min arrival buffer included
          </p>
          <p className="text-[11px] font-medium text-emerald-700">
            Scan directly at gate — skip ticket counter
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between text-[11px] text-[#64748B] pt-1">
        <span>ID Verification: Aadhaar / Passport</span>
        <span className="font-semibold text-[#111827]">Verified</span>
      </div>
    </div>
  );
}

export const HowItWorksStepper: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const shouldReduceMotion = Boolean(useReducedMotion());
  const activeStep = STEPS[activeIndex];

  return (
    <section
      aria-labelledby="how-it-works-heading"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10"
    >
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E5E7EB] pb-5">
        <div className="space-y-1.5 max-w-2xl">
          <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#C58A24] block">
            Seamless Tourism Journey
          </span>
          <h2
            id="how-it-works-heading"
            className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#111827]"
          >
            How Heritage Guard Works
          </h2>
          <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed">
            Four clear steps from checking monument density to scanning your digital pass at the gate.
          </p>
        </div>

        <Link
          href="/tickets"
          className="group inline-flex items-center gap-1.5 text-xs font-semibold text-[#C58A24] hover:text-[#9A5D14] transition-colors shrink-0 self-start md:self-auto"
        >
          <span>Start Your Reservation</span>
          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>

      {/* Interactive 12-Column Stepper + Live Mini UI Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
        {/* Left: 4 Interactive Steps (6 cols) */}
        <div className="lg:col-span-6 space-y-2.5">
          {STEPS.map((item, idx) => {
            const isActive = idx === activeIndex;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                onMouseEnter={() => setActiveIndex(idx)}
                aria-pressed={isActive}
                className={`group w-full text-left rounded-xl p-4 border transition-all duration-200 cursor-pointer flex items-start gap-3.5 ${
                  isActive
                    ? "bg-[#F8F5EE] border-[#C58A24]/55 shadow-xs"
                    : "bg-white border-[#E5E7EB] hover:bg-[#FAF8F5] hover:border-[#CBD5E1]"
                }`}
              >
                <div className="flex items-center gap-2.5 shrink-0 pt-0.5">
                  <span
                    className={`font-serif text-sm font-bold tabular-nums transition-colors ${
                      isActive ? "text-[#C58A24]" : "text-[#94A3B8]"
                    }`}
                  >
                    {item.step}
                  </span>
                  <StepCustomIcon id={item.id} active={isActive} />
                </div>

                <div className="flex-1 min-w-0 space-y-1">
                  <h3 className="font-serif text-base font-semibold text-[#111827]">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#64748B] leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Right: Interactive Mini UI Preview Card (6 cols) */}
        <div className="lg:col-span-6 rounded-xl bg-white border border-[#E5E7EB] shadow-sm p-5 sm:p-6 flex flex-col justify-between gap-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeStep.id}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
            >
              <StepPreviewPanel stepId={activeStep.id} />
            </motion.div>
          </AnimatePresence>

          <div className="pt-4 border-t border-[#F1F5F9] flex items-center justify-between gap-3">
            <span className="text-[11px] font-medium text-[#64748B]">
              Step {activeStep.step} of 04 · {activeStep.title}
            </span>
            <Link
              href={activeStep.ctaHref}
              className="group inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#111827] hover:bg-[#1E293B] text-white text-xs font-semibold transition-colors"
            >
              <span>{activeStep.ctaLabel}</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#E5B55C] group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};
