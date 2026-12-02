import React from "react";
import { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getDestinationBySlug,
  getDestinations,
  getDestinationTimeSlots,
  getDestinationTicketCategories,
} from "@/services/destinationQueries";
import { getCrowdSummaryBySlug } from "@/services/crowdQueries";
import { CrowdStatusBadge } from "@/components/crowd/CrowdStatusBadge";
import { CrowdChart } from "@/components/crowd/CrowdChart";
import { PredictionForecastWidget } from "@/components/crowd/PredictionForecastWidget";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { formatCurrency, formatTime } from "@/lib/utils/formatters";
import {
  generateTouristAttractionSchema,
  generateBreadcrumbSchema,
} from "@/lib/utils/seoMetadata";
import {
  MapPin,
  Clock,
  Ticket,
  ShieldAlert,
  Building2,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  Info,
} from "lucide-react";

interface DestinationPageProps {
  params: Promise<{ slug: string }>;
}

// Generate Dynamic Metadata for SEO
export async function generateMetadata({
  params,
}: DestinationPageProps): Promise<Metadata> {
  const { slug } = await params;
  const destination = await getDestinationBySlug(slug);

  if (!destination) {
    return {
      title: "Destination Not Found",
    };
  }

  return {
    title: `${destination.name} - Timings, Tickets & Live Crowd Status`,
    description: `Plan your visit to ${destination.name} in ${destination.location}. View architecture history, ticket prices, official visiting hours, and crowd density forecasts.`,
    keywords: [
      `${destination.name} ticket price`,
      `${destination.name} visiting hours`,
      `best time to visit ${destination.name}`,
      `${destination.name} crowd status`,
      `${destination.name} architecture`,
    ],
    openGraph: {
      title: `${destination.name} - Heritage Site Crowd Management`,
      description: destination.short_description,
      images: [{ url: destination.cover_image_url }],
    },
  };
}

// Generate static params for all destinations
export async function generateStaticParams() {
  const destinations = await getDestinations();
  return destinations.map((d) => ({ slug: d.slug }));
}

export default async function DestinationDetailPage({
  params,
}: DestinationPageProps) {
  const { slug } = await params;
  const destination = await getDestinationBySlug(slug);

  if (!destination) {
    notFound();
  }

  const [timeSlots, ticketCategories, crowdSummary] = await Promise.all([
    getDestinationTimeSlots(destination.id),
    getDestinationTicketCategories(destination.id),
    getCrowdSummaryBySlug(slug),
  ]);

  const attractionSchema = generateTouristAttractionSchema(destination);
  const breadcrumbSchema = generateBreadcrumbSchema([
    { name: "Destinations", url: "/destinations" },
    { name: destination.name, url: `/destinations/${destination.slug}` },
  ]);

  return (
    <article className="space-y-12 pb-20">
      {/* JSON-LD Schemas */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(attractionSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      {/* Hero Cover Image Section */}
      <div className="relative h-[55vh] min-h-[420px] w-full overflow-hidden">
        <Image
          src={destination.cover_image_url}
          alt={destination.name}
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-black/20" />

        <div className="absolute inset-0 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col justify-end pb-10 text-white">
          <Breadcrumbs
            items={[
              { name: "Destinations", url: "/destinations" },
              { name: destination.name, url: `/destinations/${destination.slug}` },
            ]}
          />

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-3 max-w-3xl">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-amber-500/30 backdrop-blur-md border border-amber-400/40 text-amber-200 text-xs font-semibold">
                  {destination.category}
                </span>
                <span className="px-3 py-1 rounded-full bg-slate-900/60 backdrop-blur-md text-slate-200 text-xs">
                  {destination.state}
                </span>
                <CrowdStatusBadge
                  level={destination.current_crowd_level}
                  percentage={destination.current_crowd_percentage}
                />
              </div>

              <h1 className="font-serif text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white">
                {destination.name}
              </h1>

              <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-300">
                <MapPin className="w-4 h-4 text-amber-400 shrink-0" />
                <span>{destination.location}</span>
              </div>
            </div>

            <Link
              href={`/tickets?destination=${destination.slug}`}
              className="px-6 py-3.5 rounded-xl font-semibold text-sm bg-gradient-to-r from-amber-600 to-amber-700 text-white hover:from-amber-500 shadow-xl shadow-amber-600/30 transition-all flex items-center justify-center gap-2 shrink-0"
            >
              <Ticket className="w-4 h-4" />
              <span>Reserve Entry Slot</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Main Editorial Dossier & Visit Planner Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column (8 Cols): Unified Editorial Dossier, Guidelines & Live Telemetry */}
          <div className="lg:col-span-8 space-y-8">
            {/* Unified Editorial Dossier */}
            <section className="bg-white border border-[#E5E7EB] rounded-xl p-6 sm:p-8 shadow-2xs space-y-7">
              <div className="space-y-2.5">
                <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#C58A24] block">
                  Site Overview
                </span>
                <h2 className="font-serif text-2xl font-semibold text-[#111827] tracking-tight">
                  Overview
                </h2>
                <p className="text-sm sm:text-[15px] text-[#334155] leading-relaxed max-w-[68ch]">
                  {destination.short_description}
                </p>
              </div>

              <div className="border-t border-[#F1F5F9] pt-6 space-y-2.5">
                <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[#C58A24]">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Historical Chronology</span>
                </div>
                <h3 className="font-serif text-xl font-semibold text-[#111827]">
                  Historical Background
                </h3>
                <p className="text-sm text-[#475569] leading-relaxed max-w-[68ch]">
                  {destination.historical_background}
                </p>
              </div>

              <div className="border-t border-[#F1F5F9] pt-6 space-y-2.5">
                <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[#C58A24]">
                  <Building2 className="w-3.5 h-3.5" />
                  <span>Engineering &amp; Craftsmanship</span>
                </div>
                <h3 className="font-serif text-xl font-semibold text-[#111827]">
                  Architecture &amp; Design Details
                </h3>
                <p className="text-sm text-[#475569] leading-relaxed max-w-[68ch]">
                  {destination.architecture_details}
                </p>
              </div>

              <div className="border-t border-[#F1F5F9] pt-6 space-y-2.5">
                <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[#C58A24]">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Heritage Significance</span>
                </div>
                <h3 className="font-serif text-xl font-semibold text-[#111827]">
                  Cultural Importance
                </h3>
                <p className="text-sm text-[#475569] leading-relaxed max-w-[68ch]">
                  {destination.cultural_importance}
                </p>
              </div>
            </section>

            {/* Unified Visitor Guidelines & On-Site Facilities */}
            <section className="bg-white border border-[#E5E7EB] rounded-xl shadow-2xs grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-[#E5E7EB]">
              <div className="p-6 space-y-3.5">
                <div className="flex items-center gap-2 text-[#111827] font-serif font-semibold text-base">
                  <ShieldAlert className="w-4 h-4 text-[#C58A24]" />
                  <span>Visitor Guidelines</span>
                </div>
                <ul className="space-y-2.5 text-xs text-[#475569]">
                  {destination.visitor_guidelines?.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#C58A24] mt-1.5 shrink-0" />
                      <span className="leading-relaxed">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-6 space-y-3.5">
                <div className="flex items-center gap-2 text-[#111827] font-serif font-semibold text-base">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>On-Site Facilities</span>
                </div>
                <ul className="space-y-2.5 text-xs text-[#475569]">
                  {destination.facilities?.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 mt-1.5 shrink-0" />
                      <span className="leading-relaxed">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            {/* Density Telemetry, Carrying Capacity & Short-Term Predictions */}
            {crowdSummary && (
              <section className="space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-[#E5E7EB] pb-3">
                  <div className="space-y-0.5">
                    <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#C58A24] block">
                      Carrying Capacity Telemetry
                    </span>
                    <h3 className="font-serif text-2xl font-semibold text-[#111827]">
                      Live Density &amp; Queue Telemetry
                    </h3>
                    <p className="text-xs text-[#64748B]">
                      Citing {crowdSummary.officialConservationSource}
                    </p>
                  </div>
                  <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-[#FAF8F5] text-[#64748B] border border-[#E5E7EB] self-start sm:self-auto">
                    Simulated Stream
                  </span>
                </div>

                {/* Precision 20-Segment Capacity Gauge + 4-Cell Strip */}
                <div className="bg-white border border-[#E5E7EB] rounded-xl p-5 space-y-4 shadow-2xs">
                  <div className="flex items-center justify-between text-xs text-[#475569]">
                    <span className="font-medium">Current Monument Occupancy</span>
                    <span className="font-semibold text-[#111827] tabular-nums">
                      {crowdSummary.currentVisitors.toLocaleString()} /{" "}
                      {crowdSummary.maxCapacity.toLocaleString()} visitors (
                      {crowdSummary.currentCrowdPercentage}%)
                    </span>
                  </div>

                  <div
                    className="grid grid-cols-20 gap-1"
                    role="progressbar"
                    aria-valuenow={Math.round(crowdSummary.currentCrowdPercentage)}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`${destination.name} occupancy`}
                  >
                    {Array.from({ length: 20 }).map((_, idx) => {
                      const pct = Math.round(crowdSummary.currentCrowdPercentage);
                      const filled = Math.max(1, Math.round(pct / 5));
                      const barColor =
                        pct >= crowdSummary.thresholds.high
                          ? "bg-red-600"
                          : pct >= crowdSummary.thresholds.moderate
                          ? "bg-amber-500"
                          : "bg-emerald-600";
                      return (
                        <span
                          key={idx}
                          className={`h-2 rounded-[2px] ${
                            idx < filled ? barColor : "bg-[#E5E7EB]"
                          }`}
                        />
                      );
                    })}
                  </div>

                  <dl className="grid grid-cols-2 sm:grid-cols-4 bg-[#FAF8F5] border border-[#E5E7EB] rounded-lg divide-y sm:divide-y-0 sm:divide-x divide-[#E5E7EB]">
                    <div className="p-3">
                      <dt className="text-[10px] text-[#64748B] font-medium">
                        Queue Wait
                      </dt>
                      <dd className="text-sm font-semibold text-[#9A5D14] mt-0.5 tabular-nums">
                        {crowdSummary.waitTimeMinutes} mins
                      </dd>
                    </div>
                    <div className="p-3">
                      <dt className="text-[10px] text-[#64748B] font-medium">
                        Queue Length
                      </dt>
                      <dd className="text-sm font-semibold text-[#111827] mt-0.5 tabular-nums">
                        {crowdSummary.queueLength} visitors
                      </dd>
                    </div>
                    <div className="p-3">
                      <dt className="text-[10px] text-[#64748B] font-medium">
                        Entry Flow
                      </dt>
                      <dd className="text-sm font-semibold text-emerald-700 mt-0.5 tabular-nums">
                        {crowdSummary.avgEntryRatePerMin} /min
                      </dd>
                    </div>
                    <div className="p-3">
                      <dt className="text-[10px] text-[#64748B] font-medium">
                        Flow Trend
                      </dt>
                      <dd className="text-sm font-semibold text-[#111827] mt-0.5 capitalize">
                        {crowdSummary.crowdTrend}
                      </dd>
                    </div>
                  </dl>
                </div>

                {/* Short-Term Predictions */}
                <div className="p-5 rounded-xl bg-white border border-[#E5E7EB] shadow-2xs">
                  <PredictionForecastWidget
                    predictions={crowdSummary.predictions}
                    config={{
                      max_approved_capacity: crowdSummary.maxCapacity,
                      threshold_low: crowdSummary.thresholds.low,
                      threshold_moderate: crowdSummary.thresholds.moderate,
                      threshold_high: crowdSummary.thresholds.high,
                    }}
                  />
                </div>

                {/* Hourly Diurnal Curve */}
                <CrowdChart
                  hourlyTrends={crowdSummary.hourlyTrends}
                  destinationName={destination.name}
                  bestVisitingHours={destination.best_visiting_hours}
                  waitTimeMinutes={crowdSummary.waitTimeMinutes}
                  entryRatePerHour={crowdSummary.entryRatePerHour}
                />
              </section>
            )}
          </div>

          {/* Right Column (4 Cols Sticky): Unified Visit Planner */}
          <aside className="lg:col-span-4 lg:sticky lg:top-20 space-y-4">
            <div className="bg-white border border-[#E5E7EB] rounded-xl shadow-2xs overflow-hidden divide-y divide-[#F1F5F9]">
              {/* Section A: Visiting Hours & Schedule */}
              <div className="p-5 space-y-4">
                <h3 className="font-serif font-semibold text-lg text-[#111827]">
                  Visiting Hours &amp; Schedule
                </h3>

                <dl className="space-y-2.5 text-xs">
                  <div className="flex items-center justify-between py-1 border-b border-[#F1F5F9]">
                    <dt className="text-[#64748B]">Daily Opening</dt>
                    <dd className="font-semibold text-[#111827] tabular-nums">
                      {formatTime(destination.opening_time)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between py-1 border-b border-[#F1F5F9]">
                    <dt className="text-[#64748B]">Daily Closing</dt>
                    <dd className="font-semibold text-[#111827] tabular-nums">
                      {formatTime(destination.closing_time)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between py-1 border-b border-[#F1F5F9]">
                    <dt className="text-[#64748B]">Closed Days</dt>
                    <dd className="font-semibold text-rose-700">
                      {destination.closed_days?.length > 0
                        ? destination.closed_days.join(", ")
                        : "Open 7 Days a Week"}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between py-1">
                    <dt className="text-[#64748B]">Avg Duration</dt>
                    <dd className="font-semibold text-[#111827]">
                      {destination.recommended_visit_duration}
                    </dd>
                  </div>
                </dl>

                <div className="p-3 rounded-lg bg-[#FAF8F5] border border-[#E5E7EB] text-xs space-y-1">
                  <span className="font-semibold text-[#9A5D14] block">
                    Recommended Window
                  </span>
                  <p className="text-[#475569] leading-relaxed">
                    {destination.best_visiting_hours}
                  </p>
                </div>
              </div>

              {/* Section B: Official Entry Tariffs */}
              <div className="p-5 space-y-3.5">
                <h3 className="font-serif font-semibold text-lg text-[#111827]">
                  Official Entry Tariffs
                </h3>

                <div className="divide-y divide-[#F1F5F9] border border-[#E5E7EB] rounded-lg bg-[#FAF8F5]/60">
                  {ticketCategories.map((tc) => (
                    <div key={tc.id} className="p-3 space-y-0.5">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-[#111827]">
                          {tc.category_name}
                        </span>
                        <span className="font-bold text-[#111827] tabular-nums shrink-0">
                          {formatCurrency(tc.price)}
                        </span>
                      </div>
                      {tc.description && (
                        <p className="text-[11px] text-[#64748B]">
                          {tc.description}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Section C: Available Entry Slots + Primary CTA */}
              <div className="p-5 space-y-4">
                <h3 className="font-serif font-semibold text-lg text-[#111827]">
                  Available Entry Slots
                </h3>

                <div className="space-y-2">
                  {timeSlots.map((slot) => {
                    const dotColor =
                      slot.expected_crowd_level === "Low"
                        ? "bg-emerald-600 text-emerald-700"
                        : slot.expected_crowd_level === "Moderate"
                        ? "bg-amber-500 text-amber-700"
                        : "bg-red-600 text-red-700";
                    const [dotBg, textCol] = dotColor.split(" ");

                    return (
                      <div
                        key={slot.id}
                        className="px-3 py-2 rounded-lg bg-[#FAF8F5] border border-[#E5E7EB] flex items-center justify-between gap-2 text-xs"
                      >
                        <span className="font-medium text-[#111827] truncate">
                          {slot.label}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1.5 text-[11px] font-semibold shrink-0 ${textCol}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${dotBg}`} />
                          {slot.expected_crowd_level}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <Link
                  href={`/tickets?destination=${destination.slug}`}
                  className="group w-full py-3 px-4 rounded-lg font-semibold text-xs tracking-wide bg-[#111827] hover:bg-[#1E293B] text-white transition-colors flex items-center justify-center gap-2 shadow-2xs"
                >
                  <span>Book Slot For This Site</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#E5B55C] group-hover:translate-x-0.5 transition-transform" />
                </Link>
              </div>
            </div>

            {/* Restrained Telemetry Notice */}
            <div className="flex items-start gap-2 px-3.5 py-2.5 rounded-lg bg-white border border-[#E5E7EB] text-[11px] text-[#64748B]">
              <Info className="w-3.5 h-3.5 text-[#C58A24] shrink-0 mt-0.5" />
              <span>
                <strong className="text-[#111827]">Simulated Demo Data:</strong>{" "}
                Telemetry reflects predictive models for demonstration evaluation.
              </span>
            </div>
          </aside>
        </div>
      </div>

      {/* Bottom Priority Reservation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-xl bg-[#0F172A] text-white p-6 sm:p-8 border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-2xl">
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#E5B55C] block">
              Priority Digital Turnstile Pass
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-white">
              Ready to Visit {destination.name}?
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Reserve your timed visiting window in advance. Scannable QR passes with 3-hour validity are issued immediately upon confirmation.
            </p>
          </div>

          <Link
            href={`/tickets?destination=${destination.slug}`}
            className="group shrink-0 w-full md:w-auto px-6 py-3.5 rounded-lg font-semibold text-xs sm:text-sm bg-gradient-to-b from-[#D4982E] to-[#B67B1B] text-white border border-[#E5B55C]/60 shadow-lg hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2"
          >
            <Ticket className="w-4 h-4 text-[#FFFBEB]" />
            <span>
              Reserve Tickets (from {formatCurrency(destination.base_ticket_price)})
            </span>
            <ArrowRight className="w-4 h-4 text-[#FFFBEB] group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>
      </div>
    </article>
  );
}
