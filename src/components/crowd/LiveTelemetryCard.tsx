"use client";

import React, { useState } from "react";
import Link from "next/link";
import { DestinationCrowdSummary } from "@/services/crowdQueries";
import { PredictionForecastWidget } from "./PredictionForecastWidget";
import { CrowdChart } from "./CrowdChart";
import { TurnstileScannerModal } from "./TurnstileScannerModal";
import {
  TrendingUp,
  TrendingDown,
  Minus,
  QrCode,
  ChevronDown,
  ChevronUp,
  Activity,
  ArrowUpRight,
  ArrowDownRight,
  ArrowRight,
} from "lucide-react";

interface LiveTelemetryCardProps {
  summary: DestinationCrowdSummary;
  onRefreshNeeded?: () => void;
}

const STATUS_META = {
  Low: {
    dot: "bg-emerald-600",
    text: "text-emerald-700",
    bar: "bg-emerald-600",
    label: "Low Crowd",
  },
  Moderate: {
    dot: "bg-amber-600",
    text: "text-amber-700",
    bar: "bg-amber-500",
    label: "Moderate",
  },
  High: {
    dot: "bg-orange-600",
    text: "text-orange-700",
    bar: "bg-orange-500",
    label: "High Crowd",
  },
  "Very High": {
    dot: "bg-red-600",
    text: "text-red-700",
    bar: "bg-red-600",
    label: "Very High",
  },
} as const;

export const LiveTelemetryCard: React.FC<LiveTelemetryCardProps> = ({
  summary,
  onRefreshNeeded,
}) => {
  const [showHourlyChart, setShowHourlyChart] = useState(false);
  const [isScannerOpen, setIsScannerOpen] = useState(false);

  const statusMeta =
    STATUS_META[summary.currentCrowdLevel] || STATUS_META.Moderate;

  const getTrendInline = (trend: "rising" | "stable" | "falling") => {
    switch (trend) {
      case "rising":
        return (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-orange-700">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Rising Flow</span>
          </span>
        );
      case "falling":
        return (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
            <TrendingDown className="w-3.5 h-3.5" />
            <span>Falling Flow</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-[#64748B]">
            <Minus className="w-3.5 h-3.5" />
            <span>Stable Flow</span>
          </span>
        );
    }
  };

  const formattedTime = summary.lastTelemetryAt
    ? new Date(summary.lastTelemetryAt).toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true,
      })
    : "Live";

  const occupancyPct = Math.max(
    0,
    Math.min(100, Math.round(summary.currentCrowdPercentage))
  );
  const filledSegments = Math.max(1, Math.round(occupancyPct / 5)); // 20 segments

  return (
    <article className="bg-white border border-[#E5E7EB] hover:border-[#CBD5E1] rounded-xl p-5 sm:p-6 space-y-5 shadow-2xs transition-colors">
      {/* Top Banner: Monument Title, Restrained Status, Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#F1F5F9] pb-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href={`/destinations/${summary.slug}`}
              className="font-serif font-semibold text-xl sm:text-2xl text-[#111827] hover:text-[#C58A24] transition-colors tracking-tight"
            >
              {summary.name}
            </Link>

            <span
              className={`inline-flex items-center gap-1.5 text-xs font-semibold ${statusMeta.text}`}
            >
              <span className={`w-2 h-2 rounded-full ${statusMeta.dot}`} />
              {statusMeta.label} ({summary.currentCrowdPercentage}%)
            </span>

            <span className="text-[#E5E7EB]" aria-hidden="true">
              |
            </span>

            {getTrendInline(summary.crowdTrend)}

            <span className="text-[10px] uppercase font-semibold tracking-wider px-2 py-0.5 bg-[#FAF8F5] text-[#64748B] border border-[#E5E7EB] rounded">
              Simulated
            </span>
          </div>

          <p className="text-xs text-[#64748B]">
            {summary.location} · {summary.officialConservationSource}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start lg:self-auto">
          <button
            type="button"
            onClick={() => setIsScannerOpen(true)}
            className="px-3 py-2 rounded-lg text-xs font-semibold text-[#111827] bg-[#FAF8F5] hover:bg-[#F8F5EE] border border-[#E5E7EB] hover:border-[#C58A24]/45 transition-colors inline-flex items-center gap-1.5 cursor-pointer"
          >
            <QrCode className="w-3.5 h-3.5 text-[#C58A24]" />
            <span>Test Turnstile Scan</span>
          </button>

          <Link
            href={`/destinations/${summary.slug}`}
            className="px-3 py-2 rounded-lg text-xs font-semibold bg-white border border-[#E5E7EB] text-[#475569] hover:text-[#111827] hover:bg-[#FAF8F5] transition-colors"
          >
            Guide
          </Link>

          <Link
            href={`/tickets?destination=${summary.slug}`}
            className="group px-3.5 py-2 rounded-lg text-xs font-semibold text-white bg-[#111827] hover:bg-[#1E293B] transition-colors inline-flex items-center gap-1.5"
          >
            <span>Reserve Slot</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#E5B55C] group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>
      </div>

      {/* Unified 6-Column Telemetry Strip */}
      <dl className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 bg-[#FAF8F5] border border-[#E5E7EB] rounded-lg divide-y sm:divide-y-0 sm:divide-x divide-[#E5E7EB]">
        <div className="p-3.5">
          <dt className="text-[11px] text-[#64748B] font-medium">
            Current Visitors
          </dt>
          <dd className="text-lg sm:text-xl font-serif font-semibold text-[#111827] tabular-nums mt-0.5">
            {summary.currentVisitors.toLocaleString()}
          </dd>
          <dd className="text-[10px] text-[#64748B] mt-0.5">Inside perimeter</dd>
        </div>

        <div className="p-3.5">
          <dt className="text-[11px] text-[#64748B] font-medium">
            Approved Capacity
          </dt>
          <dd className="text-lg sm:text-xl font-serif font-semibold text-[#111827] tabular-nums mt-0.5">
            {summary.maxCapacity.toLocaleString()}
          </dd>
          <dd className="text-[10px] text-[#64748B] mt-0.5">
            Conservation limit
          </dd>
        </div>

        <div className="p-3.5">
          <dt className="text-[11px] text-[#64748B] font-medium">
            Occupancy Rate
          </dt>
          <dd className="text-lg sm:text-xl font-serif font-semibold text-[#111827] tabular-nums mt-0.5">
            {summary.currentCrowdPercentage}%
          </dd>
          <dd className="text-[10px] text-[#64748B] mt-0.5">
            {summary.thresholds.moderate}% Mod / {summary.thresholds.high}% High
          </dd>
        </div>

        <div className="p-3.5">
          <dt className="text-[11px] text-[#64748B] font-medium">
            Queue Wait Time
          </dt>
          <dd className="text-lg sm:text-xl font-serif font-semibold text-[#9A5D14] tabular-nums mt-0.5">
            {summary.waitTimeMinutes} mins
          </dd>
          <dd className="text-[10px] text-[#64748B] mt-0.5">
            Queue: {summary.queueLength} persons
          </dd>
        </div>

        <div className="p-3.5">
          <dt className="text-[11px] text-[#64748B] font-medium">
            Gate Flow Rates
          </dt>
          <dd className="text-xs font-semibold space-y-0.5 mt-1 tabular-nums">
            <span className="flex items-center gap-1 text-emerald-700">
              <ArrowUpRight className="w-3.5 h-3.5" />
              {summary.avgEntryRatePerMin} in/min
            </span>
            <span className="flex items-center gap-1 text-rose-700">
              <ArrowDownRight className="w-3.5 h-3.5" />
              {summary.avgExitRatePerMin} out/min
            </span>
          </dd>
        </div>

        <div className="p-3.5">
          <dt className="text-[11px] text-[#64748B] font-medium">
            Last Sync
          </dt>
          <dd className="text-xs font-mono font-semibold text-[#111827] mt-1">
            {formattedTime}
          </dd>
          <dd className="text-[10px] text-emerald-700 font-medium flex items-center gap-1 mt-0.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
            Active Stream
          </dd>
        </div>
      </dl>

      {/* Precision 20-Segment Carrying Capacity Meter */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs text-[#475569]">
          <span className="font-medium">Carrying Capacity Meter</span>
          <span className="font-medium text-[#111827] tabular-nums">
            {summary.currentVisitors.toLocaleString()} /{" "}
            {summary.maxCapacity.toLocaleString()} visitors ({occupancyPct}%)
          </span>
        </div>

        <div
          className="grid grid-cols-20 gap-1"
          role="progressbar"
          aria-valuenow={occupancyPct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`${summary.name} carrying capacity ${occupancyPct}%`}
        >
          {Array.from({ length: 20 }).map((_, idx) => (
            <span
              key={idx}
              className={`h-2 rounded-[2px] transition-colors ${
                idx < filledSegments ? statusMeta.bar : "bg-[#E5E7EB]"
              }`}
            />
          ))}
        </div>

        <div className="flex justify-between text-[10px] font-mono text-[#64748B]">
          <span>0%</span>
          <span>Low: &le;{summary.thresholds.low}%</span>
          <span>Moderate: {summary.thresholds.moderate}%</span>
          <span>High Alert: {summary.thresholds.high}%</span>
          <span>100%</span>
        </div>
      </div>

      {/* Short-Term Arrival & Density Predictions */}
      <div className="p-4 rounded-lg bg-[#FAF8F5] border border-[#E5E7EB]">
        <PredictionForecastWidget
          predictions={summary.predictions}
          config={{
            max_approved_capacity: summary.maxCapacity,
            threshold_low: summary.thresholds.low,
            threshold_moderate: summary.thresholds.moderate,
            threshold_high: summary.thresholds.high,
          }}
        />
      </div>

      {/* Expandable Hourly Diurnal Flow Curves */}
      <div className="pt-1 border-t border-[#F1F5F9]">
        <button
          type="button"
          onClick={() => setShowHourlyChart(!showHourlyChart)}
          aria-expanded={showHourlyChart}
          className="w-full flex items-center justify-between text-xs font-semibold text-[#475569] hover:text-[#111827] transition-colors py-1.5 cursor-pointer"
        >
          <span className="flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 text-[#C58A24]" />
            <span>
              {showHourlyChart ? "Hide" : "View"} Hourly Historical Flow Curves (06:00 AM – 07:30 PM)
            </span>
          </span>
          {showHourlyChart ? (
            <ChevronUp className="w-4 h-4 text-[#64748B]" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[#64748B]" />
          )}
        </button>

        {showHourlyChart && (
          <div className="pt-4">
            <CrowdChart
              hourlyTrends={summary.hourlyTrends}
              destinationName={summary.name}
              bestVisitingHours={summary.bestVisitingHours}
              waitTimeMinutes={summary.waitTimeMinutes}
              entryRatePerHour={summary.entryRatePerHour}
            />
          </div>
        )}
      </div>

      {/* Turnstile QR Access Gate Scanner Modal */}
      <TurnstileScannerModal
        isOpen={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        destinationId={summary.destinationId}
        destinationName={summary.name}
        onScanCompleted={() => {
          if (onRefreshNeeded) onRefreshNeeded();
        }}
      />
    </article>
  );
};
