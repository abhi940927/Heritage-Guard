import React from "react";
import { Metadata } from "next";
import { getAllCrowdSummaries } from "@/services/crowdQueries";
import { CrowdMonitoringDashboard } from "@/components/crowd/CrowdMonitoringDashboard";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { Activity } from "lucide-react";

export const metadata: Metadata = {
  title: "Live Monument Crowd Telemetry & Predictive Analytics | Heritage Guard",
  description:
    "Real-time carrying capacity monitoring, occupancy percentage, and short-term +15m/+30m/+60m arrival predictions across India's premier monitored heritage monuments.",
  keywords: [
    "heritage crowd status",
    "monument carrying capacity",
    "Taj Mahal crowd forecast",
    "Red Fort queue wait time",
    "smart tourism crowd prediction",
    "monument entry statistics",
  ],
};

export default async function CrowdStatusPage() {
  const summaries = await getAllCrowdSummaries();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
      <Breadcrumbs items={[{ name: "Crowd Monitoring", url: "/crowd-status" }]} />

      {/* Clean Editorial Header */}
      <div className="border-b border-[#E5E7EB] pb-6 space-y-2">
        <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#C58A24]">
          <Activity className="w-3.5 h-3.5 text-[#C58A24]" />
          <span>Real-Time Density, Carrying Capacity &amp; Forecast Engine</span>
        </div>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#111827] tracking-tight">
          Smart Crowd Monitoring &amp; Forecast Console
        </h1>
        <p className="text-xs sm:text-sm text-[#64748B] max-w-3xl leading-relaxed">
          Monitor approved monument carrying capacities, current visitor occupancies, and short-term arrival forecasts across India&apos;s protected heritage sites.
        </p>
      </div>

      {/* Dynamic Client-Side Interactive Dashboard */}
      <CrowdMonitoringDashboard initialSummaries={summaries} />
    </div>
  );
}
