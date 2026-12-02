import React from "react";
import Link from "next/link";
import Image from "next/image";
import { getDestinations } from "@/services/destinationQueries";
import { getAllCrowdSummaries } from "@/services/crowdQueries";
import { DestinationCard } from "@/components/destinations/DestinationCard";
import { LiveCrowdOverviewSection } from "@/components/crowd/LiveCrowdOverviewSection";
import { ConservationImpactSection } from "@/components/sections/ConservationImpactSection";
import { HowItWorksStepper } from "@/components/sections/HowItWorksStepper";
import { VisitorVoicesMarquee } from "@/components/sections/VisitorVoicesMarquee";
import { VisitorFaqSection } from "@/components/sections/VisitorFaqSection";
import { GlassCard } from "@/components/ui/GlassCard";
import { generateWebsiteSchema, generateOrganizationSchema } from "@/lib/utils/seoMetadata";
import {
  Compass,
  Activity,
  Ticket,
  ShieldCheck,
  Clock,
  Users,
  Search,
  ArrowRight,
  Sparkles,
  ChevronRight,
  HelpCircle,
  Quote,
  CheckCircle2,
  CalendarCheck,
} from "lucide-react";

export const metadata = {
  title: "Discover Heritage. Travel Smarter | Heritage Site Crowd Management",
  description:
    "Experience India's majestic monuments without overcrowding. Check real-time crowd levels, book reserved visiting slots, and discover rich architectural history.",
};

export default async function HomePage() {
  const [allDestinations, crowdSummaries] = await Promise.all([
    getDestinations(),
    getAllCrowdSummaries(),
  ]);
  const featuredDestinations = allDestinations.filter((d) => d.is_featured);

  const websiteSchema = generateWebsiteSchema();
  const orgSchema = generateOrganizationSchema();

  return (
    <div className="space-y-20 pb-20">
      {/* Inject Structured Data JSON-LD */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(orgSchema) }}
      />

      {/* 1. HERO SECTION - Full Viewport Coverage (No white cut at bottom) */}
      <section className="relative min-h-[calc(100vh-3.5rem)] flex flex-col justify-center items-center overflow-hidden py-16 sm:py-24">
        {/* Background Image with Cinematic Zoom Motion & Glass Overlay */}
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
          <div className="relative w-full h-full hero-zoom-animation">
            <Image
              src="https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=2000&q=85"
              alt="Majestic Taj Mahal Agra during golden sunrise"
              fill
              priority
              sizes="100vw"
              className="object-cover object-center"
            />
          </div>
          <div className="absolute inset-0 hero-gradient-overlay" />
          <div className="absolute inset-0 bg-radial-gradient from-transparent via-slate-950/40 to-slate-950/85" />
        </div>

        {/* Hero Content */}
        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white space-y-8 my-auto">
          <h1 className="font-serif text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight text-white leading-[1.1]">
            Discover Heritage. <br />
            <span className="gold-gradient-text">Travel Smarter.</span>
          </h1>

          {/* Interactive Search Bar on Hero */}
          <div className="max-w-2xl mx-auto pt-2">
            <form
              action="/destinations"
              method="GET"
              className="glass-panel p-2 rounded-2xl flex flex-col sm:flex-row items-center gap-2 border border-white/30 shadow-2xl"
            >
              <div className="flex items-center gap-2 px-3 py-2 w-full flex-1">
                <Search className="w-5 h-5 text-amber-600 shrink-0" />
                <input
                  type="text"
                  name="search"
                  placeholder="Search Taj Mahal, Red Fort, Amer Palace, Caves..."
                  className="w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-amber-600 to-amber-700 text-white font-semibold text-xs tracking-wide uppercase hover:from-amber-500 hover:to-amber-600 transition-all shadow-md active:scale-95 flex items-center justify-center gap-1.5"
              >
                <span>Find Site</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>

          {/* Key CTA Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <Link
              href="/destinations"
              className="px-6 py-3.5 rounded-xl font-semibold text-sm bg-white text-slate-900 hover:bg-amber-50 transition-colors shadow-lg shadow-black/20"
            >
              Explore Destinations
            </Link>
            <Link
              href="/crowd-status"
              className="px-6 py-3.5 rounded-xl font-semibold text-sm bg-slate-900/80 backdrop-blur-md text-amber-300 border border-amber-400/40 hover:bg-slate-900 transition-colors"
            >
              Check Crowd Levels
            </Link>
            <Link
              href="/tickets"
              className="px-6 py-3.5 rounded-xl font-semibold text-sm bg-gradient-to-r from-amber-600 to-amber-700 text-white hover:from-amber-500 transition-all shadow-lg shadow-amber-600/30"
            >
              Plan Your Visit
            </Link>
          </div>

          {/* Subtle Scroll Guide */}
          <div className="pt-6 flex flex-col items-center justify-center text-xs text-amber-300/80 animate-pulse">
            <span className="text-[11px] uppercase tracking-wider font-semibold">
              Explore Live Crowd Telemetry Below
            </span>
            <ChevronRight className="w-4 h-4 rotate-90 mt-1" />
          </div>
        </div>
      </section>

      {/* 2. LIVE CROWD OVERVIEW WIDGET */}
      <LiveCrowdOverviewSection summaries={crowdSummaries} />

      {/* 3. FEATURED HERITAGE DESTINATIONS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-amber-700 block mb-1">
              Iconic Masterpieces
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-slate-900">
              Featured Heritage Destinations
            </h2>
            <p className="text-sm text-slate-600 mt-1 max-w-xl">
              Immerse yourself in UNESCO World Heritage sites, royal palaces, and monolithic wonders with optimal visiting time suggestions.
            </p>
          </div>

          <Link
            href="/destinations"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-slate-900 text-white hover:bg-amber-700 transition-colors"
          >
            <span>View All ({allDestinations.length})</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredDestinations.slice(0, 6).map((destination) => (
            <DestinationCard key={destination.id} destination={destination} />
          ))}
        </div>

        {/* Prominent See More Banner Card redirecting to /destinations */}
        <div className="pt-2">
          <Link
            href="/destinations"
            className="group block p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-amber-900 via-slate-900 to-amber-950 text-white border border-amber-400/30 hover:border-amber-400 shadow-xl transition-all duration-300"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div className="space-y-2">
                <span className="inline-flex items-center gap-2 text-xs uppercase font-bold tracking-widest text-amber-400">
                  <Compass className="w-4 h-4" />
                  National Archaeological Explorer Directory
                </span>
                <h3 className="font-serif text-2xl sm:text-3xl font-bold text-white group-hover:text-amber-200 transition-colors">
                  Explore All {allDestinations.length} Monitored Heritage Sites
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
                  Discover cosmic sun chariots, sacred floating gurdwaras, coastal triumphal arches, and Mauryan stupas across 10 Indian states with live crowd telemetry.
                </p>
              </div>

              <div className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm tracking-wide shrink-0 transition-transform group-hover:translate-x-1 shadow-lg">
                <span>See More Monuments ({allDestinations.length})</span>
                <ArrowRight className="w-4 h-4" />
              </div>
            </div>
          </Link>
        </div>
      </section>

      {/* 4. HOW THE PLATFORM WORKS */}
      <HowItWorksStepper />

      {/* 5. BENEFITS OF SMART TOURISM */}
      <ConservationImpactSection />

      {/* 6. VISITOR TESTIMONIALS */}
      <VisitorVoicesMarquee />

      {/* 7. FREQUENTLY ASKED QUESTIONS */}
      <VisitorFaqSection />

      {/* 8. CALL TO ACTION BANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <GlassCard variant="gold" className="p-8 sm:p-12 text-center space-y-6">
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-amber-950">
            Ready to Experience Heritage Without the Crowds?
          </h2>
          <p className="max-w-2xl mx-auto text-sm text-amber-900 leading-relaxed">
            Reserve your visiting window today and help preserve India&apos;s cultural legacy through sustainable, mindful travel.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/tickets"
              className="px-6 py-3.5 rounded-xl font-semibold text-sm bg-gradient-to-r from-amber-600 to-amber-700 text-white hover:from-amber-500 shadow-md transition-all"
            >
              Book Entry Slot Now
            </Link>
            <Link
              href="/destinations"
              className="px-6 py-3.5 rounded-xl font-semibold text-sm bg-white/80 border border-amber-300 text-slate-900 hover:bg-white transition-all"
            >
              Explore All {allDestinations.length} Destinations
            </Link>
          </div>
        </GlassCard>
      </section>
    </div>
  );
}
