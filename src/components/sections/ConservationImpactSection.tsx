"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";

interface ConservationPillar {
  id: string;
  tag: string;
  title: string;
  metric: string;
  metricLabel: string;
  description: string;
  image: string;
  imageAlt: string;
  captionTitle: string;
  captionSubtitle: string;
}

const PILLARS: ConservationPillar[] = [
  {
    id: "preservation",
    tag: "01 · Conservation",
    title: "Structural Preservation",
    metric: "−62%",
    metricLabel: "Peak floor abrasion",
    description:
      "Regulating peak footfall reduces microscopic wear on ancient marble plinths and curtails moisture spikes inside sealed cave sanctuaries like Ajanta and Ellora.",
    image: "/images/destinations/ajanta-caves.jpg",
    imageAlt: "Ajanta rock-cut cave sanctuary protected by carrying-capacity limits",
    captionTitle: "Ajanta & Ellora Sanctuaries",
    captionSubtitle: "Humidity & footfall capped per 2-hour window",
  },
  {
    id: "queues",
    tag: "02 · Gate Flow",
    title: "Zero Queue Waiting Times",
    metric: "45m → 8m",
    metricLabel: "Gate clearance time",
    description:
      "Visitors with reserved slots bypass lengthy on-site ticketing queues in harsh sun, cutting security check times from 45+ minutes to under 8 minutes.",
    image: "/images/destinations/amer-fort.jpg",
    imageAlt: "Amer Fort courtyard and entry ramparts in Jaipur",
    captionTitle: "Amer Fort & Mughal Citadels",
    captionSubtitle: "Dedicated QR turnstile lanes for booked slots",
  },
  {
    id: "serenity",
    tag: "03 · Experience",
    title: "Atmosphere & Serenity",
    metric: "30–55%",
    metricLabel: "Target site occupancy",
    description:
      "Experience intricate Persian calligraphy, Rajput mirrorwork, and rock-cut chaitya halls in calm, unhurried conditions rather than congested corridors.",
    image: "/images/destinations/qutub-minar.jpg",
    imageAlt: "Qutub Minar complex sandstone tower in New Delhi",
    captionTitle: "Qutub Minar Archaeological Park",
    captionSubtitle: "Balanced hourly distribution across sunrise & afternoon",
  },
];

function PillarCustomEmblem({ id, active }: { id: string; active: boolean }) {
  const stroke = active ? "#E5B55C" : "#94A3B8";
  const accent = "#C58A24";

  if (id === "preservation") {
    return (
      <svg
        viewBox="0 0 40 40"
        className="w-10 h-10 shrink-0 transition-transform duration-300 group-hover:scale-105"
        fill="none"
        aria-hidden="true"
      >
        <rect
          x="2"
          y="2"
          width="36"
          height="36"
          rx="10"
          className="transition-colors duration-300"
          fill={active ? "rgba(197, 138, 36, 0.14)" : "rgba(255, 255, 255, 0.04)"}
          stroke={active ? "rgba(229, 181, 92, 0.45)" : "rgba(148, 163, 184, 0.2)"}
          strokeWidth="1.2"
        />
        {/* Mughal Arch & Protective Foundation */}
        <path
          d="M12 29V19C12 15.2 15.5 12.8 20 10.5C24.5 12.8 28 15.2 28 19V29"
          stroke={stroke}
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M16 29V21.5C16 19.3 17.8 17.8 20 16.5C22.2 17.8 24 19.3 24 21.5V29"
          stroke={accent}
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <line
          x1="9.5"
          y1="29.5"
          x2="30.5"
          y2="29.5"
          stroke={stroke}
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (id === "queues") {
    return (
      <svg
        viewBox="0 0 40 40"
        className="w-10 h-10 shrink-0 transition-transform duration-300 group-hover:scale-105"
        fill="none"
        aria-hidden="true"
      >
        <rect
          x="2"
          y="2"
          width="36"
          height="36"
          rx="10"
          fill={active ? "rgba(197, 138, 36, 0.14)" : "rgba(255, 255, 255, 0.04)"}
          stroke={active ? "rgba(229, 181, 92, 0.45)" : "rgba(148, 163, 184, 0.2)"}
          strokeWidth="1.2"
        />
        {/* Fast-Track Time Arc & Gate Pass */}
        <circle
          cx="20"
          cy="20"
          r="9"
          stroke={stroke}
          strokeWidth="1.5"
          strokeDasharray="42 16"
          strokeLinecap="round"
        />
        <path
          d="M20 14.5V20L23.8 22.2"
          stroke={accent}
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M27.5 11.5L30 14L27.5 16.5"
          stroke={stroke}
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 40 40"
      className="w-10 h-10 shrink-0 transition-transform duration-300 group-hover:scale-105"
      fill="none"
      aria-hidden="true"
    >
      <rect
        x="2"
        y="2"
        width="36"
        height="36"
        rx="10"
        fill={active ? "rgba(197, 138, 36, 0.14)" : "rgba(255, 255, 255, 0.04)"}
        stroke={active ? "rgba(229, 181, 92, 0.45)" : "rgba(148, 163, 184, 0.2)"}
        strokeWidth="1.2"
      />
      {/* Balanced Colonnade & Calm Wave */}
      <path
        d="M10 23.5C12.5 21 15 21 17.5 23.5C20 26 22.5 26 25 23.5C27.5 21 29 21 30.5 22.5"
        stroke={accent}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <circle cx="20" cy="14.5" r="3" stroke={stroke} strokeWidth="1.5" />
      <path
        d="M12 18.5C13.8 14.5 16.7 12.5 20 12.5C23.3 12.5 26.2 14.5 28 18.5"
        stroke={stroke}
        strokeWidth="1.2"
        strokeOpacity="0.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export const ConservationImpactSection: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const shouldReduceMotion = Boolean(useReducedMotion());
  const activePillar = PILLARS[activeIndex];

  return (
    <section
      aria-labelledby="conservation-heading"
      className="bg-[#0F172A] text-white py-16 sm:py-20 relative overflow-hidden border-y border-slate-800/80"
    >
      {/* Subtle architectural coordinate grid backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            "linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-10">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-800 pb-6">
          <div className="space-y-2 max-w-2xl">
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#E5B55C] block">
              Conservation &amp; Visitor Flow
            </span>
            <h2
              id="conservation-heading"
              className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-white"
            >
              Why Smart Crowd Management Matters
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Uncontrolled surges accelerate wear on fragile sandstone and marble while forcing visitors into long queues.
            </p>
          </div>

          <Link
            href="/about"
            className="group inline-flex items-center gap-1.5 text-xs font-semibold text-[#E5B55C] hover:text-amber-300 transition-colors shrink-0 self-start md:self-auto"
          >
            <span>Read Conservation Framework</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-200" />
          </Link>
        </div>

        {/* Asymmetric 12-Column Showcase: Real Monument Visual + Interactive Pillars */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          {/* Left: Real Monument Photography Frame (5 cols) */}
          <div className="lg:col-span-5 relative min-h-[280px] sm:min-h-[340px] rounded-2xl overflow-hidden border border-slate-700/70 bg-slate-900 shadow-2xl">
            <AnimatePresence mode="wait">
              <motion.div
                key={activePillar.id}
                initial={shouldReduceMotion ? false : { opacity: 0.4, scale: 1.02 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0.4 }}
                transition={{ duration: 0.35, ease: "easeOut" }}
                className="absolute inset-0"
              >
                <Image
                  src={activePillar.image}
                  alt={activePillar.imageAlt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 42vw"
                  className="object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/35 to-transparent" />
              </motion.div>
            </AnimatePresence>

            {/* Bottom Photo Caption & Impact Metric */}
            <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 flex items-end justify-between gap-4 z-10">
              <div className="space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#E5B55C] block">
                  {activePillar.tag}
                </span>
                <h3 className="font-serif text-lg sm:text-xl font-semibold text-white">
                  {activePillar.captionTitle}
                </h3>
                <p className="text-xs text-slate-300">
                  {activePillar.captionSubtitle}
                </p>
              </div>

              <div className="text-right shrink-0 px-3 py-2 rounded-xl bg-slate-950/80 backdrop-blur-md border border-slate-700/80">
                <span className="font-serif text-lg sm:text-xl font-bold text-[#E5B55C] block leading-none tabular-nums">
                  {activePillar.metric}
                </span>
                <span className="text-[10px] text-slate-300 block mt-1">
                  {activePillar.metricLabel}
                </span>
              </div>
            </div>
          </div>

          {/* Right: 3 Interactive Architectural Pillars (7 cols) */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-3.5">
            {PILLARS.map((pillar, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={pillar.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  onMouseEnter={() => setActiveIndex(idx)}
                  aria-pressed={isActive}
                  className={`group w-full text-left rounded-xl p-4 sm:p-5 border transition-all duration-200 cursor-pointer flex items-start gap-4 ${
                    isActive
                      ? "bg-slate-800/85 border-[#C58A24]/60 shadow-[0_10px_30px_-12px_rgba(197,138,36,0.28)]"
                      : "bg-slate-900/60 border-slate-800 hover:bg-slate-800/50 hover:border-slate-700"
                  }`}
                >
                  <PillarCustomEmblem id={pillar.id} active={isActive} />

                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex items-center justify-between gap-3">
                      <h3
                        className={`font-serif text-base sm:text-lg font-semibold transition-colors ${
                          isActive
                            ? "text-white"
                            : "text-slate-200 group-hover:text-white"
                        }`}
                      >
                        {pillar.title}
                      </h3>
                      <span
                        className={`text-xs font-semibold tabular-nums shrink-0 transition-colors ${
                          isActive ? "text-[#E5B55C]" : "text-slate-400"
                        }`}
                      >
                        {pillar.metric}
                      </span>
                    </div>

                    <p className="text-xs sm:text-[13px] text-slate-300/90 leading-relaxed">
                      {pillar.description}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
