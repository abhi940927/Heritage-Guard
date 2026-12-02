import React from "react";
import { Metadata } from "next";
import {
  getDestinations,
  getDestinationTimeSlots,
  getDestinationTicketCategories,
} from "@/services/destinationQueries";
import { getCurrentActiveUser } from "@/services/authService";
import { TicketBookingForm } from "@/components/booking/TicketBookingForm";
import { SignInRequiredCard } from "@/components/booking/SignInRequiredCard";
import { Breadcrumbs } from "@/components/layout/Breadcrumbs";
import { Ticket } from "lucide-react";

export const metadata: Metadata = {
  title: "Ticket Booking & Time Slot Reservation | Heritage Site Management",
  description:
    "Reserve official time slots and entry passes for India's protected heritage sites including Taj Mahal, Red Fort, Amer Fort, and Qutub Minar. Transparent pricing and crowd-managed entry.",
  keywords: [
    "Taj Mahal ticket online",
    "Red Fort entry ticket",
    "monument time slot booking",
    "ASI monument tickets",
    "Amer palace visiting reservation",
  ],
};

interface TicketsPageProps {
  searchParams: Promise<{ destination?: string }>;
}

export default async function TicketsPage({ searchParams }: TicketsPageProps) {
  const [resolvedParams, destinations, currentUser] = await Promise.all([
    searchParams,
    getDestinations(),
    getCurrentActiveUser(),
  ]);
  const initialSlug = resolvedParams.destination || "taj-mahal";
  const selectedDest =
    destinations.find((d) => d.slug === initialSlug) || destinations[0];

  const [timeSlots, ticketCategories] = selectedDest
    ? await Promise.all([
        getDestinationTimeSlots(selectedDest.id),
        getDestinationTicketCategories(selectedDest.id),
      ])
    : [[], []];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
      <Breadcrumbs items={[{ name: "Ticket Reservations", url: "/tickets" }]} />

      <div className="border-b border-[#E5E7EB] pb-5 space-y-2">
        <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#C58A24]">
          <Ticket className="w-3.5 h-3.5 text-[#C58A24]" />
          <span>Official Digital Reservation Window</span>
        </div>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#111827] tracking-tight">
          Heritage Entry Passes &amp; Time Slots
        </h1>
        <p className="text-xs sm:text-sm text-[#64748B] max-w-2xl leading-relaxed">
          Select your monument, choose a capacity-governed visiting window, and register your party. Digital QR passes are issued immediately upon confirmation.
        </p>
      </div>

      {/* Enforce Authentication Requirement */}
      {!currentUser ? (
        <SignInRequiredCard
          destination={selectedDest}
          redirectUrl={`/tickets?destination=${selectedDest.slug}`}
        />
      ) : (
        <TicketBookingForm
          destinations={destinations}
          initialDestinationSlug={initialSlug}
          initialTimeSlots={timeSlots}
          initialTicketCategories={ticketCategories}
          currentUser={currentUser}
        />
      )}
    </div>
  );
}
