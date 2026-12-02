"use client";

import React, { useState, useEffect } from "react";
import { DestinationCrowdSummary } from "@/services/crowdQueries";
import { LiveTelemetryCard } from "./LiveTelemetryCard";
import {
  Activity,
  Search,
  RefreshCw,
  QrCode,
  Info,
} from "lucide-react";
import { TurnstileScannerModal } from "./TurnstileScannerModal";

interface CrowdMonitoringDashboardProps {
  initialSummaries: DestinationCrowdSummary[];
}

export const CrowdMonitoringDashboard: React.FC<CrowdMonitoringDashboardProps> = ({
  initialSummaries,
}) => {
  const [summaries, setSummaries] = useState<DestinationCrowdSummary[]>(initialSummaries);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedState, setSelectedState] = useState("all");
  const [selectedLevel, setSelectedLevel] = useState("all");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<string>(() =>
    initialSummaries[0]?.lastTelemetryAt
      ? new Date(initialSummaries[0].lastTelemetryAt).toLocaleTimeString("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: true,
        })
      : "Live"
  );
  const [isGlobalScannerOpen, setIsGlobalScannerOpen] = useState(false);
  const selectedMonumentForScan = initialSummaries[0]?.destinationId || "";

  const states = Array.from(new Set(initialSummaries.map((s) => s.state))).sort();

  const fetchLiveTelemetry = async () => {
    setIsRefreshing(true);
    try {
      const res = await fetch("/api/crowd");
      if (res.ok) {
        const json = await res.json();
        if (json.data) {
          setSummaries(json.data);
          setLastUpdated(
            new Date().toLocaleTimeString("en-IN", {
              hour: "2-digit",
              minute: "2-digit",
              second: "2-digit",
              hour12: true,
            })
          );
        }
      }
    } catch (e) {
      console.warn("Could not fetch live crowd telemetry:", e);
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    const timer = setInterval(() => {
      fetchLiveTelemetry();
    }, 45000);
    return () => clearInterval(timer);
  }, []);

  const filteredSummaries = summaries.filter((s) => {
    const matchSearch =
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchState =
      selectedState === "all" ||
      s.state.toLowerCase() === selectedState.toLowerCase();
    const matchLevel =
      selectedLevel === "all" ||
      s.currentCrowdLevel.toLowerCase() === selectedLevel.toLowerCase();
    return matchSearch && matchState && matchLevel;
  });

  const lowCount = summaries.filter((s) => s.currentCrowdLevel === "Low").length;
  const modCount = summaries.filter((s) => s.currentCrowdLevel === "Moderate").length;
  const highCount = summaries.filter(
    (s) => s.currentCrowdLevel === "High" || s.currentCrowdLevel === "Very High"
  ).length;
  const totalVisitorsAcrossAll = summaries.reduce(
    (acc, s) => acc + s.currentVisitors,
    0
  );

  return (
    <div className="space-y-6">
      {/* Restrained Informational Telemetry Notice */}
      <div className="flex items-start sm:items-center justify-between gap-3 px-4 py-2.5 rounded-lg bg-white border border-[#E5E7EB] text-xs text-[#475569]">
        <div className="flex items-start sm:items-center gap-2.5">
          <Info className="w-4 h-4 text-[#C58A24] shrink-0 mt-0.5 sm:mt-0" />
          <p className="leading-relaxed">
            <strong className="text-[#111827] font-semibold">
              Predictive Telemetry Stream:
            </strong>{" "}
            Crowd densities, wait times, and gate flow rates reflect predictive arrival models; optical turnstiles and overhead sensors connect via our open API gateway.
          </p>
        </div>
        <span className="hidden md:inline-flex px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider bg-[#F8F5EE] text-[#9A5D14] border border-[#C58A24]/30 shrink-0">
          Simulated Stream
        </span>
      </div>

      {/* Unified 4-Cell KPI Summary Strip */}
      <div className="bg-white border border-[#E5E7EB] rounded-xl shadow-2xs grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[#E5E7EB]">
        <div className="p-3.5 sm:p-5 space-y-1">
          <div className="flex items-center gap-1.5 text-xs font-medium text-[#64748B]">
            <span className="w-2 h-2 rounded-full bg-emerald-600" />
            <span>Low Footfall Sites</span>
          </div>
          <p className="font-serif text-lg sm:text-2xl font-semibold text-[#111827] tabular-nums">
            {lowCount} Monuments
          </p>
          <p className="text-[11px] text-emerald-700 font-medium">
            &le; 30% site occupancy
          </p>
        </div>

        <div className="p-3.5 sm:p-5 space-y-1">
          <div className="flex items-center gap-1.5 text-xs font-medium text-[#64748B]">
            <span className="w-2 h-2 rounded-full bg-amber-500" />
            <span>Moderate Density</span>
          </div>
          <p className="font-serif text-lg sm:text-2xl font-semibold text-[#111827] tabular-nums">
            {modCount} Sites
          </p>
          <p className="text-[11px] text-amber-700 font-medium">
            Comfortable visiting pace
          </p>
        </div>

        <div className="p-3.5 sm:p-5 space-y-1">
          <div className="flex items-center gap-1.5 text-xs font-medium text-[#64748B]">
            <span className="w-2 h-2 rounded-full bg-red-600" />
            <span>High / Surging Density</span>
          </div>
          <p className="font-serif text-lg sm:text-2xl font-semibold text-[#111827] tabular-nums">
            {highCount} Sites
          </p>
          <p className="text-[11px] text-red-700 font-medium">
            Priority slot recommended
          </p>
        </div>

        <div className="p-3.5 sm:p-5 space-y-1">
          <div className="flex items-center gap-1.5 text-xs font-medium text-[#64748B]">
            <Activity className="w-3.5 h-3.5 text-[#C58A24]" />
            <span>Monitored Footfall</span>
          </div>
          <p className="font-serif text-lg sm:text-2xl font-semibold text-[#111827] tabular-nums">
            {totalVisitorsAcrossAll.toLocaleString()}
          </p>
          <p className="text-[11px] text-[#64748B]">
            Active visitors across {summaries.length} sites
          </p>
        </div>
      </div>

      {/* Filters and Control Toolbar */}
      <div className="bg-white border border-[#E5E7EB] rounded-xl p-4 space-y-3 shadow-2xs">
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter by monument name, city, or category..."
              className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-[#E5E7EB] text-[#111827] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#C58A24]/25 focus:border-[#C58A24] bg-[#FAF8F5]/50"
            />
          </div>

          {/* Filter Dropdowns & Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedState}
              onChange={(e) => setSelectedState(e.target.value)}
              aria-label="Filter by state"
              className="px-3 py-2 text-xs rounded-lg border border-[#E5E7EB] bg-white text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#C58A24]/25 focus:border-[#C58A24]"
            >
              <option value="all">All States ({states.length})</option>
              {states.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>

            <select
              value={selectedLevel}
              onChange={(e) => setSelectedLevel(e.target.value)}
              aria-label="Filter by crowd level"
              className="px-3 py-2 text-xs rounded-lg border border-[#E5E7EB] bg-white text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#C58A24]/25 focus:border-[#C58A24]"
            >
              <option value="all">All Crowd Levels</option>
              <option value="low">Low Crowd</option>
              <option value="moderate">Moderate Crowd</option>
              <option value="high">High Crowd</option>
              <option value="very high">Very High Crowd</option>
            </select>

            <button
              type="button"
              onClick={fetchLiveTelemetry}
              disabled={isRefreshing}
              className="px-3 py-2 rounded-lg border border-[#E5E7EB] bg-white hover:bg-[#F8F5EE] text-[#111827] transition-colors shrink-0 inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer"
              title="Refresh telemetry"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 text-[#64748B] ${
                  isRefreshing ? "animate-spin text-[#C58A24]" : ""
                }`}
              />
              <span>Sync</span>
            </button>

            <button
              type="button"
              onClick={() => setIsGlobalScannerOpen(true)}
              className="px-3.5 py-2 rounded-lg bg-[#111827] hover:bg-[#1E293B] text-white text-xs font-semibold shadow-2xs inline-flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer"
            >
              <QrCode className="w-3.5 h-3.5 text-[#E5B55C]" />
              <span>Simulate Turnstile Gate</span>
            </button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[11px] text-[#64748B] pt-2.5 border-t border-[#F1F5F9]">
          <span>
            Showing <strong className="text-[#111827]">{filteredSummaries.length}</strong> of{" "}
            {summaries.length} monitored heritage sites
          </span>
          <span className="font-mono">
            Last sync: <strong className="text-[#111827]">{lastUpdated || "Just now"}</strong> (45s auto-refresh)
          </span>
        </div>
      </div>

      {/* Live Monitored Telemetry Cards */}
      <div className="space-y-5">
        {filteredSummaries.length === 0 ? (
          <div className="bg-white border border-[#E5E7EB] rounded-xl p-12 text-center space-y-3">
            <Activity className="w-8 h-8 text-[#94A3B8] mx-auto" />
            <h3 className="font-serif font-semibold text-lg text-[#111827]">
              No monuments match your selected filters.
            </h3>
            <p className="text-xs text-[#64748B]">
              Try adjusting your search criteria or reset filters to view all monitored heritage sites.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSelectedState("all");
                setSelectedLevel("all");
              }}
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#111827] text-white cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          filteredSummaries.map((summary) => (
            <LiveTelemetryCard
              key={summary.destinationId}
              summary={summary}
              onRefreshNeeded={fetchLiveTelemetry}
            />
          ))
        )}
      </div>

      {/* Global Turnstile Gate Simulator Modal */}
      {isGlobalScannerOpen && (
        <TurnstileScannerModal
          isOpen={isGlobalScannerOpen}
          onClose={() => setIsGlobalScannerOpen(false)}
          destinationId={selectedMonumentForScan}
          destinationName={
            summaries.find((s) => s.destinationId === selectedMonumentForScan)?.name ||
            "Taj Mahal"
          }
          onScanCompleted={fetchLiveTelemetry}
        />
      )}
    </div>
  );
};
