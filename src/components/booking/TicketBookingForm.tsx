"use client";

import React, { useState, useMemo, useEffect } from "react";
import { Destination, VisitingTimeSlot, TicketCategory, Booking } from "@/types";
import { Button } from "@/components/ui/Button";
import { formatCurrency, formatDate } from "@/lib/utils/formatters";
import { cn } from "@/lib/utils/cn";
import { BookingVoucherPass } from "./BookingVoucherPass";
import {
  Clock,
  ShieldCheck,
  AlertCircle,
  CreditCard,
  Lock,
  Zap,
} from "lucide-react";

// Client-side dynamic loader for Razorpay checkout SDK
const loadRazorpayScript = (): Promise<boolean> => {
  return new Promise((resolve) => {
    if (typeof window !== "undefined" && (window as any).Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

interface TicketBookingFormProps {
  destinations: Destination[];
  initialDestinationSlug?: string;
  initialTimeSlots?: VisitingTimeSlot[];
  initialTicketCategories?: TicketCategory[];
  currentUser?: {
    id: string;
    email: string;
    full_name: string;
    dob?: string;
    phone_number?: string;
  } | null;
}

export const TicketBookingForm: React.FC<TicketBookingFormProps> = ({
  destinations,
  initialDestinationSlug,
  initialTimeSlots = [],
  initialTicketCategories = [],
  currentUser = null,
}) => {
  const [activeUser, setActiveUser] = useState(currentUser);
  const [selectedSlug, setSelectedSlug] = useState<string>(
    initialDestinationSlug || (destinations[0]?.slug ?? "taj-mahal")
  );

  // Sync selected destination whenever URL parameter changes (e.g. from /destinations/taj-mahal)
  useEffect(() => {
    if (initialDestinationSlug) {
      setSelectedSlug(initialDestinationSlug);
    }
  }, [initialDestinationSlug]);

  const selectedDestination = useMemo(() => {
    return (
      destinations.find((d) => d.slug === selectedSlug) || destinations[0]
    );
  }, [destinations, selectedSlug]);

  const [visitDate, setVisitDate] = useState<string>(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split("T")[0];
  });

  const [selectedSlotId, setSelectedSlotId] = useState<string>("ts-taj-1");
  const [leadName, setLeadName] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [phone, setPhone] = useState<string>("");

  const [visitors, setVisitors] = useState<
    {
      fullName: string;
      age: number;
      categoryName: string;
      idProofType: string;
      idProofNumber: string;
    }[]
  >([
    {
      fullName: "",
      age: 30,
      categoryName: "Indian Citizen",
      idProofType: "Aadhaar Card",
      idProofNumber: "",
    },
  ]);

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<"demo" | "razorpay">("demo");
  const [siteFilter, setSiteFilter] = useState<string>("");

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.reload();
  };

  // Auto-prefill authenticated user details if logged in
  useEffect(() => {
    const applyUser = (user: {
      id: string;
      email: string;
      full_name: string;
      dob?: string;
      phone_number?: string;
    }) => {
      setActiveUser(user);
      if (!leadName) setLeadName(user.full_name || "");
      if (!email) setEmail(user.email || "");
      if (!phone && user.phone_number) setPhone(user.phone_number);

      let calculatedAge = 28;
      if (user.dob) {
        const birthYear = new Date(user.dob).getFullYear();
        if (!isNaN(birthYear)) {
          calculatedAge = Math.max(1, new Date().getFullYear() - birthYear);
        }
      }

      setVisitors((prev) => {
        if (prev.length > 0 && !prev[0].fullName) {
          return [
            {
              ...prev[0],
              fullName: user.full_name || "",
              age: calculatedAge,
            },
            ...prev.slice(1),
          ];
        }
        return prev;
      });
    };

    if (currentUser) {
      applyUser(currentUser);
    } else {
      fetch("/api/auth/me")
        .then((res) => res.json())
        .then((data) => {
          if (data.authenticated && data.user) {
            applyUser(data.user);
          }
        })
        .catch(() => {});
    }
  }, [currentUser]);

  // Time slots for selected destination
  const availableSlots = useMemo(() => {
    const slots = initialTimeSlots.filter(
      (s) => s.destination_id === selectedDestination?.id
    );
    if (slots.length > 0) return slots;
    return [
      {
        id: "slot-gen-1",
        destination_id: selectedDestination?.id,
        start_time: "08:00:00",
        end_time: "11:00:00",
        label: "Morning Batch (08:00 - 11:00)",
        max_capacity: 2500,
        expected_crowd_level: "Low" as const,
      },
      {
        id: "slot-gen-2",
        destination_id: selectedDestination?.id,
        start_time: "11:30:00",
        end_time: "14:30:00",
        label: "Midday Batch (11:30 - 14:30)",
        max_capacity: 3500,
        expected_crowd_level: "High" as const,
      },
      {
        id: "slot-gen-3",
        destination_id: selectedDestination?.id,
        start_time: "15:00:00",
        end_time: "18:00:00",
        label: "Late Afternoon Sunset (15:00 - 18:00)",
        max_capacity: 3000,
        expected_crowd_level: "Moderate" as const,
      },
    ];
  }, [selectedDestination, initialTimeSlots]);

  // Categories for pricing
  const availableCategories = useMemo(() => {
    const cats = initialTicketCategories.filter(
      (c) => c.destination_id === selectedDestination?.id
    );
    if (cats.length > 0) return cats;
    return [
      {
        id: "cat-1",
        destination_id: selectedDestination?.id,
        category_name: "Indian Citizen",
        price: selectedDestination?.base_ticket_price || 50,
        currency: "INR",
        description: "Official Government Photo ID required at turnstile",
      },
      {
        id: "cat-2",
        destination_id: selectedDestination?.id,
        category_name: "Foreign Tourist",
        price: 550,
        currency: "INR",
        description: "Includes fast-track priority lane access",
      },
      {
        id: "cat-3",
        destination_id: selectedDestination?.id,
        category_name: "Child (Below 15 Years)",
        price: 0,
        currency: "INR",
        description: "Complimentary entry with valid age verification proof",
      },
    ];
  }, [selectedDestination, initialTicketCategories]);

  // Price calculation
  const totalAmount = useMemo(() => {
    return visitors.reduce((sum, v) => {
      const cat = availableCategories.find(
        (c) => c.category_name === v.categoryName
      );
      return sum + (cat ? cat.price : selectedDestination?.base_ticket_price || 50);
    }, 0);
  }, [visitors, availableCategories, selectedDestination]);

  const addVisitor = () => {
    if (visitors.length >= 6) return;
    setVisitors((prev) => [
      ...prev,
      {
        fullName: "",
        age: 25,
        categoryName: "Indian Citizen",
        idProofType: "Aadhaar Card",
        idProofNumber: "",
      },
    ]);
  };

  const removeVisitor = (index: number) => {
    if (visitors.length <= 1) return;
    setVisitors((prev) => prev.filter((_, i) => i !== index));
  };

  const handleVisitorChange = (
    index: number,
    field: string,
    value: string | number
  ) => {
    setVisitors((prev) =>
      prev.map((v, i) => (i === index ? { ...v, [field]: value } : v))
    );
  };

  // Handler 1: Demo / Instant Test Payment (Immediate Confirmation & Voucher)
  const handleDemoPayment = async (payload: any) => {
    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      const res = await fetch("/api/payments/demo-payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookingPayload: payload }),
      });

      const data = await res.json();
      if (!res.ok || !data.booking) {
        throw new Error(data.error || "Failed to confirm demo booking.");
      }

      setConfirmedBooking(data.booking);
    } catch (err: any) {
      console.error("Demo booking error:", err);
      setErrorMessage(
        err.message || "Failed to process demo payment. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handler 2: Official Razorpay Payment Gateway (UPI, Cards, NetBanking)
  const handleRazorpayPayment = async (payload: any) => {
    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      // 1. Ensure Razorpay Checkout SDK is ready
      const isScriptLoaded = await loadRazorpayScript();
      if (!isScriptLoaded) {
        throw new Error(
          "Could not initialize Razorpay payment gateway. Please ensure you are connected to the internet."
        );
      }

      // 2. Initialize official order on backend with Razorpay API
      const orderResponse = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: payload.totalAmount,
          destinationName: payload.destinationName,
          destinationSlug: payload.destinationSlug,
          visitDate: payload.visitDate,
          slotLabel: payload.slotLabel,
          leadName: payload.leadName,
          email: payload.email,
          phone: payload.phone,
        }),
      });

      const orderData = await orderResponse.json();
      if (!orderResponse.ok || !orderData.orderId) {
        throw new Error(
          orderData.error || "Failed to create payment order with Razorpay."
        );
      }

      // 3. Launch native Razorpay checkout modal
      const options = {
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency || "INR",
        name: "Heritage Guard",
        description: `Archaeological Entry Pass for ${payload.destinationName}`,
        order_id: orderData.orderId,
        image: selectedDestination.cover_image_url || undefined,
        prefill: {
          name: payload.leadName,
          email: payload.email,
          contact: payload.phone,
        },
        theme: {
          color: "#0F172A",
        },
        modal: {
          ondismiss: () => {
            setIsSubmitting(false);
          },
        },
        handler: async (paymentResponse: {
          razorpay_payment_id: string;
          razorpay_order_id: string;
          razorpay_signature: string;
        }) => {
          try {
            setIsSubmitting(true);
            const verifyResponse = await fetch("/api/payments/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                razorpay_order_id: paymentResponse.razorpay_order_id,
                razorpay_payment_id: paymentResponse.razorpay_payment_id,
                razorpay_signature: paymentResponse.razorpay_signature,
                bookingPayload: payload,
              }),
            });

            const verifyData = await verifyResponse.json();
            if (!verifyResponse.ok || !verifyData.booking) {
              throw new Error(
                verifyData.error || "Payment verification failed with ticketing authority."
              );
            }

            setConfirmedBooking(verifyData.booking);
          } catch (verifyErr: any) {
            console.error("Payment verification failure:", verifyErr);
            setErrorMessage(
              verifyErr.message || "Failed to verify payment with ticketing authority."
            );
          } finally {
            setIsSubmitting(false);
          }
        },
      };

      const razorpayCheckout = new (window as any).Razorpay(options);
      razorpayCheckout.on("payment.failed", (failResponse: any) => {
        console.error("Razorpay payment failed:", failResponse);
        setErrorMessage(
          failResponse?.error?.description ||
            failResponse?.error?.reason ||
            "Payment attempt failed or was rejected by bank."
        );
        setIsSubmitting(false);
      });

      razorpayCheckout.open();
    } catch (err: any) {
      console.error("Checkout initiation error:", err);
      setErrorMessage(
        err.message || "Unable to proceed to payment. Please try again."
      );
      setIsSubmitting(false);
    }
  };

  const handleSubmitBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!leadName.trim()) {
      setErrorMessage("Please provide the primary lead visitor's full name.");
      return;
    }
    if (!email.trim() || !email.includes("@")) {
      setErrorMessage("Please enter a valid contact email for ticket delivery.");
      return;
    }
    if (!phone.trim()) {
      setErrorMessage("Please provide a contact phone number.");
      return;
    }

    const uncompletedVisitor = visitors.find((v) => !v.fullName.trim());
    if (uncompletedVisitor) {
      setErrorMessage("Please enter full names for all registered visitors.");
      return;
    }

    const chosenSlot = availableSlots.find((s) => s.id === selectedSlotId);
    const slotLabel = chosenSlot
      ? chosenSlot.label
      : "Standard Morning Slot (09:00 - 12:00)";

    const payload = {
      destinationId: selectedDestination.id,
      destinationName: selectedDestination.name,
      destinationSlug: selectedDestination.slug,
      timeSlotId: selectedSlotId,
      slotLabel,
      visitDate,
      leadName,
      email,
      phone,
      visitors,
      totalAmount,
    };

    if (paymentMethod === "demo") {
      await handleDemoPayment(payload);
    } else {
      await handleRazorpayPayment(payload);
    }
  };

  const filteredDestinations = useMemo(() => {
    const q = siteFilter.trim().toLowerCase();
    if (!q) return destinations;
    return destinations.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.state.toLowerCase().includes(q) ||
        d.location.toLowerCase().includes(q)
    );
  }, [destinations, siteFilter]);

  const activeSlotObj = useMemo(
    () => availableSlots.find((s) => s.id === selectedSlotId) || availableSlots[0],
    [availableSlots, selectedSlotId]
  );

  // If booking is confirmed, show the voucher modal with real dynamic QR Code
  if (confirmedBooking) {
    return (
      <BookingVoucherPass
        booking={confirmedBooking}
        onBookAnother={() => {
          setConfirmedBooking(null);
          setLeadName("");
          setVisitors([
            {
              fullName: "",
              age: 28,
              categoryName: "Indian Citizen",
              idProofType: "Aadhaar Card",
              idProofNumber: "",
            },
          ]);
        }}
      />
    );
  }

  return (
    <form onSubmit={handleSubmitBooking} className="space-y-6">
      {errorMessage && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs sm:text-sm flex items-center gap-2.5">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Authenticated Explorer Status Bar */}
      {activeUser && (
        <div className="px-4 py-3 rounded-xl bg-white border border-[#E5E7EB] text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 shadow-2xs">
          <div className="flex items-center gap-2.5">
            <span className="w-2 h-2 rounded-full bg-emerald-600 shrink-0" />
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span className="font-semibold text-[#111827]">
                {activeUser.full_name}
              </span>
              <span className="text-[#64748B]">({activeUser.email})</span>
              <span className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                Verified Explorer
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="text-[#64748B] hover:text-[#111827] underline text-xs font-medium self-end sm:self-auto cursor-pointer"
          >
            Switch Account
          </button>
        </div>
      )}

      {/* 2-Column Checkout Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Left Column (8 Cols): 4 Clean Checkout Steps */}
        <div className="lg:col-span-8 space-y-6">
          {/* Step 1: Select Heritage Monument */}
          <section className="bg-white border border-[#E5E7EB] rounded-xl p-5 sm:p-6 space-y-4 shadow-2xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#F1F5F9] pb-3.5">
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-md bg-[#111827] text-[#E5B55C] flex items-center justify-center text-xs font-bold tabular-nums">
                  1
                </span>
                <h2 className="font-serif font-semibold text-lg text-[#111827]">
                  Select Heritage Monument
                </h2>
              </div>

              <input
                type="text"
                value={siteFilter}
                onChange={(e) => setSiteFilter(e.target.value)}
                placeholder="Search 16 monuments..."
                aria-label="Search heritage monuments"
                className="w-full sm:w-56 px-3 py-1.5 text-xs rounded-lg border border-[#E5E7EB] bg-[#FAF8F5]/60 text-[#111827] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 focus:ring-[#C58A24]/25 focus:border-[#C58A24]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 max-h-[290px] overflow-y-auto pr-1">
              {filteredDestinations.map((d) => {
                const isSelected = selectedSlug === d.slug;
                const dotColor =
                  d.current_crowd_level === "Low"
                    ? "bg-emerald-600 text-emerald-700"
                    : d.current_crowd_level === "Moderate"
                    ? "bg-amber-500 text-amber-700"
                    : "bg-red-600 text-red-700";
                const [dotBg, textCol] = dotColor.split(" ");

                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setSelectedSlug(d.slug)}
                    className={cn(
                      "p-3 rounded-lg text-left border transition-all text-xs flex flex-col justify-between gap-2 cursor-pointer",
                      isSelected
                        ? "bg-[#F8F5EE] border-[#C58A24] ring-1 ring-[#C58A24]/30 text-[#111827]"
                        : "bg-white border-[#E5E7EB] hover:border-[#CBD5E1] hover:bg-[#FAF8F5]/60 text-[#475569]"
                    )}
                  >
                    <div>
                      <span className="font-semibold text-[#111827] block line-clamp-1">
                        {d.name}
                      </span>
                      <span className="text-[#64748B] text-[11px] block mt-0.5">
                        {d.state}
                      </span>
                    </div>
                    <div className="flex items-center justify-between pt-1 border-t border-[#F1F5F9]">
                      <span
                        className={`inline-flex items-center gap-1 text-[10px] font-semibold ${textCol}`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${dotBg}`} />
                        {d.current_crowd_level}
                      </span>
                      <span className="font-semibold text-[#111827] tabular-nums">
                        {formatCurrency(d.base_ticket_price)}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Step 2: Date & Visiting Slot */}
          <section className="bg-white border border-[#E5E7EB] rounded-xl p-5 sm:p-6 space-y-4 shadow-2xs">
            <div className="flex items-center gap-2.5 border-b border-[#F1F5F9] pb-3.5">
              <span className="w-6 h-6 rounded-md bg-[#111827] text-[#E5B55C] flex items-center justify-center text-xs font-bold tabular-nums">
                2
              </span>
              <h2 className="font-serif font-semibold text-lg text-[#111827]">
                Visit Date &amp; Arrival Window
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#111827] mb-1.5">
                  Scheduled Date
                </label>
                <input
                  type="date"
                  value={visitDate}
                  min={new Date().toISOString().split("T")[0]}
                  onChange={(e) => setVisitDate(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-white rounded-lg border border-[#E5E7EB] focus:outline-none focus:ring-2 focus:ring-[#C58A24]/25 focus:border-[#C58A24] text-[#111827]"
                  required
                />
                {selectedDestination?.closed_days?.length > 0 && (
                  <p className="text-[11px] text-rose-700 font-medium mt-1.5">
                    Closed weekly on {selectedDestination.closed_days.join(", ")}
                  </p>
                )}
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-[#111827] mb-1.5">
                  Capacity-Governed Time Slot
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {availableSlots.map((slot) => {
                    const isSelected = selectedSlotId === slot.id;
                    const dotColor =
                      slot.expected_crowd_level === "Low"
                        ? "bg-emerald-600 text-emerald-700"
                        : slot.expected_crowd_level === "Moderate"
                        ? "bg-amber-500 text-amber-700"
                        : "bg-red-600 text-red-700";
                    const [dotBg, textCol] = dotColor.split(" ");

                    return (
                      <button
                        key={slot.id}
                        type="button"
                        onClick={() => setSelectedSlotId(slot.id)}
                        className={cn(
                          "px-3 py-2.5 rounded-lg border text-left text-xs transition-all flex items-center justify-between gap-2 cursor-pointer",
                          isSelected
                            ? "bg-[#F8F5EE] border-[#C58A24] ring-1 ring-[#C58A24]/30 text-[#111827] font-semibold"
                            : "bg-white border-[#E5E7EB] hover:border-[#CBD5E1] text-[#475569]"
                        )}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <Clock className="w-3.5 h-3.5 text-[#C58A24] shrink-0" />
                          <span className="truncate">{slot.label}</span>
                        </div>
                        <span
                          className={`inline-flex items-center gap-1 text-[10px] font-semibold shrink-0 ${textCol}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${dotBg}`} />
                          {slot.expected_crowd_level}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </section>

          {/* Step 3: Lead Contact & Visitor Manifest */}
          <section className="bg-white border border-[#E5E7EB] rounded-xl p-5 sm:p-6 space-y-5 shadow-2xs">
            <div className="flex items-center justify-between border-b border-[#F1F5F9] pb-3.5">
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-md bg-[#111827] text-[#E5B55C] flex items-center justify-center text-xs font-bold tabular-nums">
                  3
                </span>
                <h2 className="font-serif font-semibold text-lg text-[#111827]">
                  Visitor Details &amp; ID Manifest
                </h2>
              </div>
              <button
                type="button"
                onClick={addVisitor}
                disabled={visitors.length >= 6}
                className="text-xs font-semibold text-[#C58A24] hover:text-[#9A5D14] disabled:opacity-40 cursor-pointer"
              >
                + Add Visitor (Max 6)
              </button>
            </div>

            {/* Lead Visitor Contact Details */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-lg bg-[#FAF8F5] border border-[#E5E7EB]">
              <div>
                <label className="block text-[11px] font-semibold text-[#111827] mb-1">
                  Lead Visitor Name *
                </label>
                <input
                  type="text"
                  placeholder="e.g. Rahul Sharma"
                  value={leadName}
                  onChange={(e) => setLeadName(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-white rounded-lg border border-[#E5E7EB] focus:outline-none focus:ring-2 focus:ring-[#C58A24]/25 focus:border-[#C58A24]"
                  required
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#111827] mb-1">
                  Email for E-Ticket *
                </label>
                <input
                  type="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-white rounded-lg border border-[#E5E7EB] focus:outline-none focus:ring-2 focus:ring-[#C58A24]/25 focus:border-[#C58A24]"
                  required
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#111827] mb-1">
                  Mobile Number *
                </label>
                <input
                  type="tel"
                  placeholder="+91 98765 43210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-white rounded-lg border border-[#E5E7EB] focus:outline-none focus:ring-2 focus:ring-[#C58A24]/25 focus:border-[#C58A24]"
                  required
                />
              </div>
            </div>

            {/* Individual Visitors */}
            <div className="space-y-2.5">
              {visitors.map((visitor, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-lg bg-white border border-[#E5E7EB] flex flex-col sm:flex-row sm:items-center gap-2.5"
                >
                  <div className="sm:w-7 font-semibold text-xs text-[#64748B] tabular-nums">
                    #{idx + 1}
                  </div>

                  <div className="flex-1 grid grid-cols-1 sm:grid-cols-4 gap-2">
                    <input
                      type="text"
                      placeholder="Visitor Full Name"
                      value={visitor.fullName}
                      onChange={(e) =>
                        handleVisitorChange(idx, "fullName", e.target.value)
                      }
                      className="px-2.5 py-2 text-xs bg-white rounded-lg border border-[#E5E7EB] focus:outline-none focus:ring-2 focus:ring-[#C58A24]/25 focus:border-[#C58A24]"
                      required
                    />

                    <input
                      type="number"
                      placeholder="Age"
                      min={1}
                      max={110}
                      value={visitor.age}
                      onChange={(e) =>
                        handleVisitorChange(idx, "age", Number(e.target.value))
                      }
                      className="px-2.5 py-2 text-xs bg-white rounded-lg border border-[#E5E7EB] focus:outline-none focus:ring-2 focus:ring-[#C58A24]/25 focus:border-[#C58A24]"
                      required
                    />

                    <select
                      value={visitor.categoryName}
                      onChange={(e) =>
                        handleVisitorChange(idx, "categoryName", e.target.value)
                      }
                      className="px-2.5 py-2 text-xs bg-white rounded-lg border border-[#E5E7EB] focus:outline-none focus:ring-2 focus:ring-[#C58A24]/25 focus:border-[#C58A24]"
                    >
                      {availableCategories.map((c) => (
                        <option key={c.id} value={c.category_name}>
                          {c.category_name} ({formatCurrency(c.price)})
                        </option>
                      ))}
                    </select>

                    <select
                      value={visitor.idProofType}
                      onChange={(e) =>
                        handleVisitorChange(idx, "idProofType", e.target.value)
                      }
                      className="px-2.5 py-2 text-xs bg-white rounded-lg border border-[#E5E7EB] focus:outline-none focus:ring-2 focus:ring-[#C58A24]/25 focus:border-[#C58A24]"
                    >
                      <option value="Aadhaar Card">Aadhaar Card</option>
                      <option value="Passport">Passport</option>
                      <option value="Voter ID">Voter ID</option>
                      <option value="Driver License">Driver License</option>
                      <option value="Student Photo ID">Student Photo ID</option>
                    </select>
                  </div>

                  {visitors.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeVisitor(idx)}
                      className="text-xs text-rose-600 hover:text-rose-700 font-medium px-2 py-1 cursor-pointer"
                    >
                      Remove
                    </button>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* Step 4: Payment Method Selection */}
          <section className="bg-white border border-[#E5E7EB] rounded-xl p-5 sm:p-6 space-y-4 shadow-2xs">
            <div className="flex items-center justify-between border-b border-[#F1F5F9] pb-3.5">
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-md bg-[#111827] text-[#E5B55C] flex items-center justify-center text-xs font-bold tabular-nums">
                  4
                </span>
                <h2 className="font-serif font-semibold text-lg text-[#111827]">
                  Payment Method
                </h2>
              </div>
              <span className="text-[11px] font-medium text-[#64748B] flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                256-bit Encrypted
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {/* Method 1: Demo Payment */}
              <div
                onClick={() => setPaymentMethod("demo")}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setPaymentMethod("demo");
                  }
                }}
                className={cn(
                  "p-4 rounded-xl border cursor-pointer transition-all select-none",
                  paymentMethod === "demo"
                    ? "border-emerald-600 bg-emerald-50/40 ring-1 ring-emerald-600/20"
                    : "border-[#E5E7EB] bg-white hover:border-[#CBD5E1]"
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div
                      className={cn(
                        "w-9 h-9 rounded-lg flex items-center justify-center shrink-0",
                        paymentMethod === "demo"
                          ? "bg-emerald-600 text-white"
                          : "bg-[#FAF8F5] text-[#64748B] border border-[#E5E7EB]"
                      )}
                    >
                      <Zap className="w-4 h-4" />
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-[#111827] text-sm">
                          Demo Payment
                        </span>
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          Instant Pass
                        </span>
                      </div>
                      <p className="text-xs text-[#64748B] leading-snug">
                        1-click test checkout that issues your QR entry pass immediately without card or UPI details.
                      </p>
                    </div>
                  </div>
                  <div
                    className={cn(
                      "w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 mt-1",
                      paymentMethod === "demo"
                        ? "border-emerald-600 bg-emerald-600"
                        : "border-[#CBD5E1]"
                    )}
                  >
                    {paymentMethod === "demo" && (
                      <div className="w-1.5 h-1.5 rounded-full bg-white" />
                    )}
                  </div>
                </div>
              </div>

              {/* Method 2: Razorpay Gateway */}
              <div
                onClick={() => setPaymentMethod("razorpay")}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setPaymentMethod("razorpay");
                  }
                }}
                className={cn(
                  "p-4 rounded-xl border cursor-pointer transition-all select-none",
                  paymentMethod === "razorpay"
                    ? "border-[#C58A24] bg-[#F8F5EE] ring-1 ring-[#C58A24]/25"
                    : "border-[#E5E7EB] bg-white hover:border-[#CBD5E1]"
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div
                      className={cn(
                        "w-9 h-9 rounded-lg flex items-center justify-center shrink-0",
                        paymentMethod === "razorpay"
                          ? "bg-[#111827] text-[#E5B55C]"
                          : "bg-[#FAF8F5] text-[#64748B] border border-[#E5E7EB]"
                      )}
                    >
                      <CreditCard className="w-4 h-4" />
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-[#111827] text-sm">
                          Razorpay Gateway
                        </span>
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-[#FAF8F5] text-[#9A5D14] border border-[#C58A24]/30">
                          UPI / Cards
                        </span>
                      </div>
                      <p className="text-xs text-[#64748B] leading-snug">
                        Pay securely using UPI (GPay, PhonePe, Paytm), Credit/Debit Cards, or NetBanking.
                      </p>
                    </div>
                  </div>
                  <div
                    className={cn(
                      "w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 mt-1",
                      paymentMethod === "razorpay"
                        ? "border-[#C58A24] bg-[#C58A24]"
                        : "border-[#CBD5E1]"
                    )}
                  >
                    {paymentMethod === "razorpay" && (
                      <div className="w-1.5 h-1.5 rounded-full bg-white" />
                    )}
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Right Sticky Column (4 Cols): Order Summary & Checkout */}
        <aside className="lg:col-span-4 lg:sticky lg:top-20">
          <div className="bg-white border border-[#E5E7EB] rounded-xl shadow-sm overflow-hidden">
            <div className="bg-[#0F172A] text-white p-5 space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#E5B55C] block">
                Reservation Summary
              </span>
              <h3 className="font-serif text-lg font-semibold leading-snug">
                {selectedDestination.name}
              </h3>
              <p className="text-xs text-slate-300">
                {selectedDestination.location}, {selectedDestination.state}
              </p>
            </div>

            <div className="p-5 space-y-4">
              <dl className="space-y-2.5 text-xs border-b border-[#F1F5F9] pb-4">
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-[#64748B]">Visit Date</dt>
                  <dd className="font-semibold text-[#111827] tabular-nums">
                    {formatDate(visitDate)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-[#64748B]">Arrival Window</dt>
                  <dd className="font-semibold text-[#111827] text-right">
                    {activeSlotObj?.label || "Morning Slot"}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-[#64748B]">Registered Visitors</dt>
                  <dd className="font-semibold text-[#111827] tabular-nums">
                    {visitors.length} {visitors.length === 1 ? "person" : "persons"}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt className="text-[#64748B]">Checkout Mode</dt>
                  <dd className="font-semibold text-[#111827]">
                    {paymentMethod === "demo" ? "Demo Instant Pass" : "Razorpay UPI / Card"}
                  </dd>
                </div>
              </dl>

              {/* Total Payable */}
              <div className="flex items-baseline justify-between">
                <span className="text-xs font-medium text-[#64748B]">
                  Payable Entry Tariff
                </span>
                <span className="font-serif text-2xl font-bold text-[#111827] tabular-nums">
                  {formatCurrency(totalAmount)}
                </span>
              </div>

              {/* Primary Checkout CTA */}
              <Button
                type="submit"
                size="lg"
                variant="primary"
                isLoading={isSubmitting}
                className={cn(
                  "w-full font-semibold shadow-sm transition-all cursor-pointer",
                  paymentMethod === "demo"
                    ? "bg-emerald-600 hover:bg-emerald-700 text-white"
                    : "bg-[#111827] hover:bg-[#1E293B] text-white"
                )}
              >
                {paymentMethod === "demo" ? (
                  <>
                    <Zap className="w-4 h-4 mr-2" />
                    <span>Continue with Demo Payment</span>
                  </>
                ) : (
                  <>
                    <Lock className="w-4 h-4 mr-2 text-[#E5B55C]" />
                    <span>Pay {formatCurrency(totalAmount)} with Razorpay</span>
                  </>
                )}
              </Button>

              <p className="text-[11px] text-[#64748B] text-center leading-relaxed">
                Digital 3-hour QR passes are generated immediately upon confirmation.
              </p>
            </div>
          </div>
        </aside>
      </div>
    </form>
  );
};
