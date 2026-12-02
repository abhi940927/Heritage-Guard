"use client";

import React, { useRef } from "react";
import Link from "next/link";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useMotionTemplate,
  useReducedMotion,
} from "framer-motion";
import {
  Activity,
  ChevronRight,
  Info,
  TrendingUp,
  TrendingDown,
  Minus,
} from "lucide-react";
import { DestinationCrowdSummary } from "@/services/crowdQueries";
import { CrowdLevel, CrowdTrend } from "@/types";

interface LiveCrowdOverviewSectionProps {
  summaries: DestinationCrowdSummary[];
}

const STATUS_STYLES: Record<
  CrowdLevel,
  {
    label: string;
    shortLabel: string;
    dotClass: string;
    dotGlowClass: string;
    textClass: string;
    barClass: string;
    strokeColor: string;
  }
> = {
  Low: {
    label: "Low",
    shortLabel: "LOW",
    dotClass: "bg-emerald-600",
    dotGlowClass: "group-hover:ring-4 group-hover:ring-emerald-500/20",
    textClass: "text-emerald-700",
    barClass: "bg-emerald-600",
    strokeColor: "#059669",
  },
  Moderate: {
    label: "Moderate",
    shortLabel: "MODERATE",
    dotClass: "bg-amber-600",
    dotGlowClass: "group-hover:ring-4 group-hover:ring-amber-500/20",
    textClass: "text-amber-700",
    barClass: "bg-amber-600",
    strokeColor: "#D97706",
  },
  High: {
    label: "High",
    shortLabel: "HIGH",
    dotClass: "bg-orange-600",
    dotGlowClass: "group-hover:ring-4 group-hover:ring-orange-500/20",
    textClass: "text-orange-700",
    barClass: "bg-orange-600",
    strokeColor: "#EA580C",
  },
  "Very High": {
    label: "Very High",
    shortLabel: "VERY HIGH",
    dotClass: "bg-red-600",
    dotGlowClass: "group-hover:ring-4 group-hover:ring-red-500/20",
    textClass: "text-red-700",
    barClass: "bg-red-600",
    strokeColor: "#DC2626",
  },
};

function getTrendDisplay(trend: CrowdTrend) {
  switch (trend) {
    case "rising":
      return {
        label: "Increasing",
        Icon: TrendingUp,
        className: "text-orange-700",
        hoverIconClass: "group-hover:-translate-y-0.5 group-hover:translate-x-0.5",
      };
    case "falling":
      return {
        label: "Decreasing",
        Icon: TrendingDown,
        className: "text-emerald-700",
        hoverIconClass: "group-hover:translate-y-0.5 group-hover:translate-x-0.5",
      };
    default:
      return {
        label: "Stable",
        Icon: Minus,
        className: "text-slate-600",
        hoverIconClass: "group-hover:translate-x-0.5",
      };
  }
}

function buildSparklinePoints(
  trends: { percentage: number }[],
  width: number,
  height: number
): string {
  if (!trends || trends.length < 2) return "";
  const max = 100;
  const min = 0;
  const stepX = width / (trends.length - 1);

  return trends
    .map((point, idx) => {
      const x = (idx * stepX).toFixed(1);
      const clamped = Math.max(min, Math.min(max, point.percentage));
      const y = (height - (clamped / max) * (height - 4) - 2).toFixed(1);
      return `${x},${y}`;
    })
    .join(" ");
}

interface MonumentMonitoringCardProps {
  summary: DestinationCrowdSummary;
  index: number;
  shouldReduceMotion: boolean;
}

const MonumentMonitoringCard: React.FC<MonumentMonitoringCardProps> = ({
  summary: c,
  index,
  shouldReduceMotion,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);

  // Motion values for zero-rerender cursor tracking
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const normX = useMotionValue(0);
  const normY = useMotionValue(0);

  // Smooth spring-damped 3D tilt (capped at ±3 degrees)
  const springConfig = { stiffness: 260, damping: 24, mass: 0.5 };
  const smoothRotateX = useSpring(
    useTransform(normY, [-0.5, 0.5], [3, -3]),
    springConfig
  );
  const smoothRotateY = useSpring(
    useTransform(normX, [-0.5, 0.5], [-3, 3]),
    springConfig
  );

  // Subtle warm golden/white radial spotlight following the cursor
  const spotlightBackground = useMotionTemplate`radial-gradient(240px circle at ${mouseX}px ${mouseY}px, rgba(196, 122, 32, 0.11), rgba(255, 255, 255, 0.35) 45%, transparent 80%)`;

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (shouldReduceMotion || e.pointerType !== "mouse" || !cardRef.current) {
      return;
    }
    const rect = cardRef.current.getBoundingClientRect();
    const localX = e.clientX - rect.left;
    const localY = e.clientY - rect.top;

    mouseX.set(localX);
    mouseY.set(localY);
    normX.set(localX / rect.width - 0.5);
    normY.set(localY / rect.height - 0.5);
  };

  const handlePointerLeave = () => {
    normX.set(0);
    normY.set(0);
  };

  const status = STATUS_STYLES[c.currentCrowdLevel] || STATUS_STYLES.Moderate;
  const trend = getTrendDisplay(c.crowdTrend);
  const TrendIcon = trend.Icon;
  const sparklinePoints = buildSparklinePoints(c.hourlyTrends, 100, 24);
  const occupancyPct = Math.max(
    0,
    Math.min(100, Math.round(c.currentCrowdPercentage))
  );
  const filledSegments = Math.max(1, Math.round(occupancyPct / 10));

  return (
    <div style={{ perspective: 900 }} className="h-full">
      <motion.article
        ref={cardRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: 0.3,
          delay: shouldReduceMotion ? 0 : index * 0.05,
          ease: "easeOut",
        }}
        whileHover={
          shouldReduceMotion
            ? undefined
            : {
                y: -5,
                transition: { duration: 0.2, ease: "easeOut" },
              }
        }
        style={
          shouldReduceMotion
            ? undefined
            : {
                rotateX: smoothRotateX,
                rotateY: smoothRotateY,
                transformStyle: "preserve-3d",
              }
        }
        className="group relative bg-white border border-[#E5E7EB] hover:border-[#C47A20]/45 rounded-lg p-4 flex flex-col justify-between gap-4 shadow-2xs hover:shadow-[0_14px_30px_-10px_rgba(15,23,42,0.12),0_0_0_1px_rgba(196,122,32,0.18)] transition-[border-color,box-shadow] duration-300 h-full overflow-hidden will-change-transform"
      >
        {/* Mouse-following radial spotlight reflection */}
        {!shouldReduceMotion && (
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
            style={{ background: spotlightBackground }}
          />
        )}

        {/* Card Header: Monument Name + Subtle Status Indicator */}
        <div className="relative z-10 flex items-start justify-between gap-3 sm:min-h-[2.5rem]">
          <Link
            href={`/destinations/${c.slug}`}
            className="text-sm font-semibold text-[#111827] group-hover:text-[#9A5D14] transition-colors duration-200 leading-snug"
          >
            {c.name}
          </Link>
          <span
            className={`inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-wide shrink-0 pt-0.5 ${status.textClass}`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full transition-shadow duration-300 ${status.dotClass} ${status.dotGlowClass}`}
              aria-hidden="true"
            />
            {status.shortLabel}
          </span>
        </div>

        {/* Structured Telemetry Metrics */}
        <dl className="relative z-10 grid grid-cols-2 gap-x-3 gap-y-2.5 text-xs border-t border-[#F1F5F9] pt-3">
          <div>
            <dt className="text-[11px] text-[#64748B] font-medium">
              Crowd Density
            </dt>
            <dd className="text-[#111827] font-semibold mt-0.5 tabular-nums">
              {status.label}{" "}
              <span className="text-[#64748B] font-normal">
                ({occupancyPct}%)
              </span>
            </dd>
          </div>

          <div>
            <dt className="text-[11px] text-[#64748B] font-medium">
              Estimated Wait
            </dt>
            <dd className="text-[#1E293B] group-hover:text-[#0F172A] font-semibold mt-0.5 tabular-nums transition-colors duration-200">
              {c.waitTimeMinutes}{" "}
              {c.waitTimeMinutes === 1 ? "minute" : "minutes"}
            </dd>
          </div>

          <div className="col-span-2 flex items-center justify-between pt-0.5">
            <dt className="text-[11px] text-[#64748B] font-medium">
              Crowd Movement
            </dt>
            <dd
              className={`inline-flex items-center gap-1 font-medium text-xs ${trend.className}`}
            >
              <TrendIcon
                className={`w-3.5 h-3.5 transition-transform duration-200 ${trend.hoverIconClass}`}
                aria-hidden="true"
              />
              <span>{trend.label}</span>
            </dd>
          </div>
        </dl>

        {/* Occupancy Meter & Diurnal Model Sparkline */}
        <div className="relative z-10 space-y-2 pt-2 border-t border-[#F1F5F9]">
          {/* 10-Segment Precision Density Meter */}
          <div className="space-y-1">
            <div className="flex items-center justify-between text-[10px] text-[#64748B]">
              <span>Capacity Occupancy</span>
              <span className="font-medium text-[#111827] tabular-nums">
                {occupancyPct}%
              </span>
            </div>
            <div
              className="grid grid-cols-10 gap-1"
              role="progressbar"
              aria-valuenow={occupancyPct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`${c.name} occupancy ${occupancyPct}%`}
            >
              {Array.from({ length: 10 }).map((_, idx) => {
                const isFilled = idx < filledSegments;
                return (
                  <span
                    key={idx}
                    className={`h-1.5 rounded-[2px] transition-all duration-300 ${
                      isFilled
                        ? `${status.barClass} opacity-90 group-hover:opacity-100 group-hover:scale-y-110`
                        : "bg-[#E5E7EB]"
                    }`}
                  />
                );
              })}
            </div>
          </div>

          {/* Minimal Diurnal Model Sparkline (only when model curve data exists) */}
          {sparklinePoints && (
            <div className="flex items-center justify-between gap-2 pt-0.5">
              <span className="text-[10px] text-[#64748B]">Daily curve</span>
              <svg
                viewBox="0 0 100 24"
                className="w-24 h-5 overflow-visible"
                aria-label={`Predicted daily crowd curve for ${c.name}`}
              >
                <polyline
                  fill="none"
                  stroke={status.strokeColor}
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={sparklinePoints}
                  className="opacity-80 group-hover:opacity-100 transition-opacity duration-300"
                />
              </svg>
            </div>
          )}
        </div>
      </motion.article>
    </div>
  );
};

export const LiveCrowdOverviewSection: React.FC<
  LiveCrowdOverviewSectionProps
> = ({ summaries }) => {
  const monuments = summaries.slice(0, 4);
  const shouldReduceMotion = Boolean(useReducedMotion());

  return (
    <section
      aria-labelledby="crowd-overview-heading"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-14 relative z-20"
    >
      <motion.div
        initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        className="bg-[#F8F7F4] border border-[#E5E7EB] rounded-xl shadow-sm p-5 sm:p-7 space-y-6"
      >
        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E5E7EB] pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Activity
                className="w-4 h-4 text-[#C47A20] shrink-0"
                aria-hidden="true"
              />
              <h2
                id="crowd-overview-heading"
                className="font-serif font-semibold text-xl sm:text-2xl tracking-tight text-[#111827]"
              >
                Live Monument Density &amp; Crowd Overview
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[#64748B]">
              Current telemetry status and entry queue flow across key historical sites.
            </p>
          </div>

          <Link
            href="/crowd-status"
            className="relative inline-flex items-center gap-1 text-xs font-semibold text-[#C47A20] hover:text-[#9A5D14] transition-colors duration-200 shrink-0 group self-start md:self-auto pb-0.5 after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[1.5px] after:w-full after:origin-left after:scale-x-0 after:bg-[#C47A20] hover:after:scale-x-100 after:transition-transform after:duration-200"
          >
            <span>Full Analytics Dashboard</span>
            <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-200" />
          </Link>
        </div>

        {/* 4 Monument Monitoring Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {monuments.map((c, index) => (
            <MonumentMonitoringCard
              key={c.destinationId}
              summary={c}
              index={index}
              shouldReduceMotion={shouldReduceMotion}
            />
          ))}
        </div>

        {/* Restrained Informational Disclaimer */}
        <div className="flex items-start sm:items-center gap-2.5 px-3.5 py-2.5 rounded-lg bg-white border border-[#E5E7EB] text-xs text-[#475569]">
          <Info
            className="w-4 h-4 text-[#64748B] shrink-0 mt-0.5 sm:mt-0"
            aria-hidden="true"
          />
          <p className="leading-relaxed">
            <span className="font-semibold text-[#111827]">
              Simulated Demo Data:
            </span>{" "}
            Telemetry reflects predictive models for academic &amp; demonstration evaluation.
          </p>
        </div>
      </motion.div>
    </section>
  );
};
