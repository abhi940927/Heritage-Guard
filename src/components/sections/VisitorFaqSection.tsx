"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { ChevronDown, ArrowRight, Phone } from "lucide-react";

interface FaqItem {
  id: string;
  category: string;
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    id: "crowd-model",
    category: "Crowd Model",
    question: "How does the crowd prediction model work?",
    answer:
      "Our system combines historical hourly gate statistics, seasonal tourism patterns, and turnstile throughput rates to estimate visitor occupancy and queue wait times in 15-, 30-, and 60-minute windows.",
  },
  {
    id: "entry-buffer",
    category: "Entry Rules",
    question: "Can I enter outside my reserved visiting time slot?",
    answer:
      "To prevent bottleneck surges at security gates, visitors are granted entry within a 30-minute buffer window around their booked slot. Arriving earlier or later may require waiting for the next available capacity window.",
  },
  {
    id: "id-documents",
    category: "Documents",
    question: "What identification documents do I need to carry?",
    answer:
      "Indian citizens must present a valid government photo ID (Aadhaar, Passport, Voter ID, or Driving License) matching the booking manifest. Foreign nationals must present their original passport at the verification gate.",
  },
  {
    id: "photography",
    category: "Photography",
    question: "Is photography permitted at all heritage sites?",
    answer:
      "Still photography for non-commercial use is permitted at most open courtyards. Tripods and drones are strictly prohibited without ASI permits, and camera flash is forbidden inside Ajanta Caves to prevent pigment damage.",
  },
  {
    id: "closed-days",
    category: "Site Timings",
    question: "Which days are major monuments closed?",
    answer:
      "The Taj Mahal is closed every Friday for prayers, while Red Fort and Ajanta Caves remain closed every Monday. Qutub Minar, Amer Fort, and Hawa Mahal are open all seven days of the week.",
  },
  {
    id: "qr-validity",
    category: "Digital Pass",
    question: "How long is my digital QR entry pass valid?",
    answer:
      "Once issued, each dynamic QR pass remains active for a 3-hour entry window and is tied to your booking reference (`HG-YYYY-XXXXX`). You can view or download your pass anytime from your Visitor Dashboard.",
  },
];

export const VisitorFaqSection: React.FC = () => {
  const [openId, setOpenId] = useState<string>(FAQ_ITEMS[0].id);
  const shouldReduceMotion = Boolean(useReducedMotion());

  const toggleItem = (id: string) => {
    setOpenId((prev) => (prev === id ? "" : id));
  };

  return (
    <section
      aria-labelledby="faq-heading"
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left Column: Editorial Heading + Support Card (4 cols) */}
        <div className="lg:col-span-4 space-y-5 lg:sticky lg:top-20">
          <div className="space-y-2">
            <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#C58A24] block">
              Visitor Guidelines &amp; Help
            </span>
            <h2
              id="faq-heading"
              className="font-serif text-3xl font-semibold tracking-tight text-[#111827]"
            >
              Frequently Asked Questions
            </h2>
            <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed">
              Practical answers on timed entry windows, valid ID proofs, closed days, and digital QR passes.
            </p>
          </div>

          <div className="rounded-xl bg-white border border-[#E5E7EB] p-4 space-y-3 shadow-2xs">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-[#111827]">
                Need gate or booking assistance?
              </p>
              <p className="text-[11px] text-[#64748B] leading-relaxed">
                Directorate support is available daily from 06:00 AM to 10:00 PM IST.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#F1F5F9]">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#475569]">
                <Phone className="w-3.5 h-3.5 text-[#C58A24]" />
                +91 (011) 2307-5500
              </span>

              <Link
                href="/contact"
                className="group inline-flex items-center gap-1 text-xs font-semibold text-[#C58A24] hover:text-[#9A5D14] transition-colors"
              >
                <span>Contact Support</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </div>
          </div>
        </div>

        {/* Right Column: Clean Interactive Accordion (8 cols) */}
        <div className="lg:col-span-8 rounded-xl bg-white border border-[#E5E7EB] divide-y divide-[#F1F5F9] shadow-2xs overflow-hidden">
          {FAQ_ITEMS.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div key={item.id} className="transition-colors">
                <button
                  type="button"
                  onClick={() => toggleItem(item.id)}
                  aria-expanded={isOpen}
                  aria-controls={`faq-panel-${item.id}`}
                  className={`w-full text-left px-5 py-4 min-h-[56px] flex items-center justify-between gap-4 cursor-pointer transition-colors ${
                    isOpen
                      ? "bg-[#FAF8F5]/80"
                      : "hover:bg-[#FAF8F5]/60"
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-3 min-w-0">
                    <span className="inline-flex w-fit px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider bg-[#F8F5EE] text-[#9A5D14] border border-[#C58A24]/25 shrink-0">
                      {item.category}
                    </span>
                    <span className="font-semibold text-sm text-[#111827] leading-snug">
                      {item.question}
                    </span>
                  </div>

                  <ChevronDown
                    className={`w-4 h-4 text-[#64748B] shrink-0 transition-transform duration-200 ${
                      isOpen ? "rotate-180 text-[#C58A24]" : ""
                    }`}
                    aria-hidden="true"
                  />
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={`faq-panel-${item.id}`}
                      initial={
                        shouldReduceMotion
                          ? { opacity: 1 }
                          : { height: 0, opacity: 0 }
                      }
                      animate={{ height: "auto", opacity: 1 }}
                      exit={
                        shouldReduceMotion
                          ? { opacity: 0 }
                          : { height: 0, opacity: 0 }
                      }
                      transition={{ duration: 0.22, ease: "easeOut" }}
                      className="overflow-hidden"
                    >
                      <div className="px-5 pb-4 pt-1 text-xs sm:text-[13px] text-[#475569] leading-relaxed bg-[#FAF8F5]/40">
                        {item.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
