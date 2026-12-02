"use client";

import React, { useState, useEffect, useRef, Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
  useTransform,
  useMotionTemplate,
  useReducedMotion,
} from "framer-motion";
import {
  Menu,
  X,
  Ticket,
  Activity,
  Compass,
  User,
  ShieldCheck,
  ChevronDown,
  Info,
  Phone,
  ArrowRight,
  Sparkles,
  MapPin,
  LogOut,
  LayoutDashboard,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { AuthNotificationToast } from "@/components/auth/AuthNotificationToast";

interface UserSessionInfo {
  id: string;
  email: string;
  full_name: string;
  avatar_url?: string;
  role: string;
}

interface MonumentNavItem {
  name: string;
  href: string;
  location: string;
  tag: string;
}

const MONUMENT_LINKS: MonumentNavItem[] = [
  {
    name: "Taj Mahal",
    href: "/destinations/taj-mahal",
    location: "Agra, Uttar Pradesh",
    tag: "UNESCO · 06:00–18:30 (Closed Fri)",
  },
  {
    name: "Red Fort (Lal Qila)",
    href: "/destinations/red-fort",
    location: "Old Delhi",
    tag: "Mughal Citadel · 09:30–16:30 (Closed Mon)",
  },
  {
    name: "Amer Fort & Palace",
    href: "/destinations/amer-fort",
    location: "Jaipur, Rajasthan",
    tag: "Hilltop Fort · 08:00–17:30 Daily",
  },
  {
    name: "Qutub Minar",
    href: "/destinations/qutub-minar",
    location: "Mehrauli, New Delhi",
    tag: "UNESCO · 07:00–17:00 Daily",
  },
  {
    name: "Hawa Mahal",
    href: "/destinations/hawa-mahal",
    location: "Jaipur, Rajasthan",
    tag: "Palace Facade · 09:00–17:00 Daily",
  },
  {
    name: "Ajanta & Ellora Caves",
    href: "/destinations/ajanta-caves",
    location: "Aurangabad, Maharashtra",
    tag: "Rock-Cut · 09:00–17:00 (Closed Mon)",
  },
];

interface InteractiveFeatureRowProps {
  href: string;
  active: boolean;
  shouldReduceMotion: boolean;
  className?: string;
  children: React.ReactNode;
}

const InteractiveFeatureRow: React.FC<InteractiveFeatureRowProps> = ({
  href,
  active,
  shouldReduceMotion,
  className,
  children,
}) => {
  const rowRef = useRef<HTMLAnchorElement>(null);
  const normX = useMotionValue(0);
  const normY = useMotionValue(0);
  const springConfig = { stiffness: 280, damping: 24, mass: 0.4 };
  const rotateX = useSpring(useTransform(normY, [-0.5, 0.5], [2, -2]), springConfig);
  const rotateY = useSpring(useTransform(normX, [-0.5, 0.5], [-2, 2]), springConfig);

  const handlePointerMove = (e: React.PointerEvent<HTMLAnchorElement>) => {
    if (shouldReduceMotion || e.pointerType !== "mouse" || !rowRef.current) {
      return;
    }
    const rect = rowRef.current.getBoundingClientRect();
    normX.set((e.clientX - rect.left) / rect.width - 0.5);
    normY.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  const handlePointerLeave = () => {
    normX.set(0);
    normY.set(0);
  };

  return (
    <div style={{ perspective: 800 }}>
      <motion.div
        style={
          shouldReduceMotion
            ? undefined
            : { rotateX, rotateY, transformStyle: "preserve-3d" }
        }
      >
        <Link
          ref={rowRef}
          href={href}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          className={cn(
            "group block rounded-lg border px-3.5 py-3 text-xs transition-all duration-200",
            !shouldReduceMotion && "hover:-translate-y-0.5 hover:shadow-sm",
            active
              ? "bg-[#F8F5EE] border-[#C58A24]/50 text-[#111827]"
              : "bg-white/80 border-[#E5E7EB]/90 text-[#111827] hover:border-[#C58A24]/45 hover:bg-[#F8F5EE]/75",
            className
          )}
        >
          {children}
        </Link>
      </motion.div>
    </div>
  );
};

export const Navbar: React.FC = () => {
  const pathname = usePathname();
  const router = useRouter();
  const shouldReduceMotion = Boolean(useReducedMotion());

  const [navMenuOpen, setNavMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [hoveredMonument, setHoveredMonument] = useState<MonumentNavItem>(
    MONUMENT_LINKS[0]
  );
  const [currentUser, setCurrentUser] = useState<UserSessionInfo | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);

  const navContainerRef = useRef<HTMLDivElement>(null);
  const megaMenuRef = useRef<HTMLDivElement>(null);
  const hasFetchedSession = useRef(false);
  const prevPathname = useRef(pathname);

  // Whole-mega-menu cursor-following spotlight (zero React re-renders)
  const menuMouseX = useMotionValue(0);
  const menuMouseY = useMotionValue(0);
  const menuSpotlight = useMotionTemplate`radial-gradient(380px circle at ${menuMouseX}px ${menuMouseY}px, rgba(197, 138, 36, 0.08), transparent 72%)`;

  const handleMegaMenuPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (shouldReduceMotion || e.pointerType !== "mouse" || !megaMenuRef.current) {
      return;
    }
    const rect = megaMenuRef.current.getBoundingClientRect();
    menuMouseX.set(e.clientX - rect.left);
    menuMouseY.set(e.clientY - rect.top);
  };

  // Smooth scroll interaction
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 12);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Fetch active user session once on mount and refresh when returning from auth/dashboard
  const checkUserSession = async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        if (data.authenticated && data.user) {
          setCurrentUser(data.user);
          return;
        }
      }
      setCurrentUser(null);
    } catch {
      setCurrentUser(null);
    }
  };

  useEffect(() => {
    const cameFromAuthFlow =
      prevPathname.current.startsWith("/login") ||
      prevPathname.current.startsWith("/register") ||
      prevPathname.current.startsWith("/auth") ||
      prevPathname.current.startsWith("/dashboard");
    prevPathname.current = pathname;

    if (!hasFetchedSession.current || cameFromAuthFlow) {
      hasFetchedSession.current = true;
      checkUserSession();
    }
  }, [pathname]);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      setCurrentUser(null);
      setNavMenuOpen(false);
      setProfileMenuOpen(false);
      router.push("/");
      router.refresh();
    } catch (err) {
      console.error("Logout error:", err);
    } finally {
      setLoggingOut(false);
    }
  };

  // Close menus on Escape key or outside click (and on navigation link click)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setNavMenuOpen(false);
        setProfileMenuOpen(false);
      }
    };

    const handleClickOutside = (e: MouseEvent) => {
      if (
        navContainerRef.current &&
        !navContainerRef.current.contains(e.target as Node)
      ) {
        setNavMenuOpen(false);
        setProfileMenuOpen(false);
      }
    };

    if (navMenuOpen || profileMenuOpen) {
      document.addEventListener("keydown", handleKeyDown);
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [navMenuOpen, profileMenuOpen]);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  const toggleMegaMenu = () => {
    setProfileMenuOpen(false);
    setNavMenuOpen((prev) => !prev);
  };

  const toggleProfileMenu = () => {
    setNavMenuOpen(false);
    setProfileMenuOpen((prev) => !prev);
  };

  const closeAllMenus = () => {
    setNavMenuOpen(false);
    setProfileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 w-full">
      {/* Separate backdrop layer so backdrop-filter does not trap fixed mobile drawer */}
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-0 -z-10 transition-all duration-300",
          isScrolled
            ? "bg-white/95 backdrop-blur-xl border-b border-[#C58A24]/20 shadow-[0_8px_30px_-10px_rgba(17,24,39,0.10)]"
            : "bg-[#FAF8F5]/88 backdrop-blur-md border-b border-[#E5E7EB]/80"
        )}
      />

      {/* Real-time Authentication Success Toast Banner */}
      <Suspense fallback={null}>
        <AuthNotificationToast />
      </Suspense>

      <div
        className="relative w-full px-3 sm:px-5 lg:px-6"
        ref={navContainerRef}
        onClick={(e) => {
          if ((e.target as HTMLElement).closest("a")) {
            closeAllMenus();
          }
        }}
      >
        <div className="flex items-center justify-between h-14">
          {/* LEFT: Heritage Guard Logo, Name & Tagline */}
          <Link
            href="/"
            className="flex items-center gap-2 sm:gap-2.5 group focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C58A24] rounded-lg shrink-0"
          >
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg overflow-hidden border border-[#C58A24]/30 bg-[#FAF8F5] shadow-2xs group-hover:border-[#C58A24]/65 group-hover:scale-[1.03] transition-all duration-200 shrink-0">
              <Image
                src="/images/heritage-guard-icon.jpg"
                alt="Heritage Guard Logo"
                width={36}
                height={36}
                className="w-full h-full object-cover"
                priority
              />
            </div>
            <div>
              <span className="font-serif font-semibold text-base sm:text-lg tracking-tight text-[#111827] group-hover:text-[#9A5D14] transition-colors duration-200 block leading-tight">
                Heritage Guard
              </span>
              <span className="hidden sm:block text-[9px] font-semibold uppercase tracking-[0.14em] text-[#64748B] leading-tight">
                Crowd Informatics &amp; Smart Tourism
              </span>
            </div>
          </Link>

          {/* RIGHT: User Profile + ADMIN Badge, Navigation Menu Trigger, Book Slot CTA */}
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            {/* User Profile + Dropdown */}
            {currentUser && (
              <div className="relative">
                <button
                  type="button"
                  onClick={toggleProfileMenu}
                  aria-expanded={profileMenuOpen}
                  aria-label="Open user account menu"
                  className={cn(
                    "inline-flex items-center gap-2 px-2 sm:px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-all duration-200 cursor-pointer select-none",
                    profileMenuOpen
                      ? "bg-[#F8F5EE] border-[#C58A24]/55 text-[#111827] shadow-2xs"
                      : "bg-white/90 hover:bg-[#F8F5EE] border-[#E5E7EB] hover:border-[#C58A24]/45 text-[#111827]"
                  )}
                >
                  {currentUser.avatar_url ? (
                    <img
                      src={currentUser.avatar_url}
                      alt={currentUser.full_name}
                      className="w-5 h-5 rounded-full object-cover border border-[#C58A24]/50"
                    />
                  ) : (
                    <div className="w-5 h-5 rounded-full bg-[#111827] text-[#FDE68A] flex items-center justify-center text-[10px] font-bold">
                      {currentUser.full_name.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <span className="hidden md:inline max-w-[100px] truncate text-[#111827]">
                    {currentUser.full_name.split(" ")[0]}
                  </span>
                  {currentUser.role === "admin" && (
                    <span className="px-1.5 py-0.5 rounded text-[9px] bg-[#111827] text-[#EAB308] font-semibold uppercase tracking-wider leading-none">
                      Admin
                    </span>
                  )}
                  <ChevronDown
                    className={cn(
                      "hidden sm:block w-3 h-3 text-[#64748B] transition-transform duration-200",
                      profileMenuOpen && "rotate-180"
                    )}
                  />
                </button>

                {/* Refined Profile Popover */}
                <AnimatePresence>
                  {profileMenuOpen && (
                    <motion.div
                      initial={
                        shouldReduceMotion
                          ? { opacity: 1 }
                          : { opacity: 0, y: -6, scale: 0.98 }
                      }
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={
                        shouldReduceMotion
                          ? { opacity: 0 }
                          : { opacity: 0, y: -4, scale: 0.98 }
                      }
                      transition={{ duration: 0.16, ease: "easeOut" }}
                      className="absolute right-0 top-[calc(100%+0.5rem)] w-60 rounded-xl border border-[#E5E7EB] bg-white shadow-[0_18px_40px_-10px_rgba(17,24,39,0.16)] p-2 z-50"
                    >
                      <div className="px-2.5 py-2 border-b border-[#F1F5F9] mb-1">
                        <p className="text-xs font-semibold text-[#111827] truncate">
                          {currentUser.full_name}
                        </p>
                        <p className="text-[11px] text-[#64748B] truncate">
                          {currentUser.email}
                        </p>
                      </div>

                      <Link
                        href="/dashboard"
                        className="flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs text-[#111827] hover:bg-[#F8F5EE] hover:text-[#9A5D14] transition-colors"
                      >
                        <LayoutDashboard className="w-3.5 h-3.5 text-[#C58A24]" />
                        <span>Visitor Dashboard</span>
                      </Link>

                      {currentUser.role === "admin" && (
                        <Link
                          href="/admin"
                          className="flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs text-[#111827] hover:bg-[#F8F5EE] hover:text-[#9A5D14] transition-colors"
                        >
                          <ShieldCheck className="w-3.5 h-3.5 text-[#C58A24]" />
                          <span>Admin Console</span>
                        </Link>
                      )}

                      <button
                        type="button"
                        onClick={handleLogout}
                        disabled={loggingOut}
                        className="w-full flex items-center gap-2 px-2.5 py-2 mt-1 border-t border-[#F1F5F9] rounded-lg text-xs text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>{loggingOut ? "Signing out..." : "Sign Out"}</span>
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {/* Navigation Menu Trigger */}
            <button
              onClick={toggleMegaMenu}
              type="button"
              className={cn(
                "flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 border cursor-pointer select-none whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C58A24]",
                navMenuOpen
                  ? "bg-[#111827] text-white border-[#111827] shadow-sm"
                  : "bg-white/90 hover:bg-[#F8F5EE] text-[#111827] border-[#E5E7EB] hover:border-[#C58A24]/45"
              )}
              aria-expanded={navMenuOpen}
              aria-label="Toggle navigation directory"
            >
              {navMenuOpen ? (
                <>
                  <X className="w-3.5 h-3.5 text-[#C58A24]" />
                  <span className="hidden sm:inline">Close Menu</span>
                </>
              ) : (
                <>
                  <Menu className="w-3.5 h-3.5 text-[#C58A24]" />
                  <span className="hidden sm:inline">Navigation Menu</span>
                  <span className="sm:hidden">Menu</span>
                  <ChevronDown className="hidden sm:block w-3.5 h-3.5 text-[#64748B] transition-transform duration-200" />
                </>
              )}
            </button>

            {/* Primary Heritage-Gold Book Slot CTA with Subtle Specular Reflection */}
            <Link
              href="/tickets"
              className="group relative overflow-hidden inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 rounded-lg text-xs font-semibold text-white bg-gradient-to-b from-[#D4982E] to-[#B67B1B] border border-[#E5B55C]/60 shadow-[0_4px_14px_-2px_rgba(197,138,36,0.42)] hover:shadow-[0_8px_20px_-4px_rgba(197,138,36,0.55)] hover:-translate-y-[1px] active:translate-y-0 active:scale-[0.98] transition-all duration-200 shrink-0 whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#111827]"
            >
              {!shouldReduceMotion && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/25 to-transparent"
                />
              )}
              <Ticket className="relative z-10 w-3.5 h-3.5 text-[#FFFBEB] group-hover:-rotate-6 transition-transform duration-200" />
              <span className="relative z-10">Book Slot</span>
            </Link>
          </div>
        </div>

        {/* DESKTOP & TABLET FLOATING MEGA MENU (md+) */}
        <AnimatePresence>
          {navMenuOpen && (
            <motion.div
              ref={megaMenuRef}
              onPointerMove={handleMegaMenuPointerMove}
              initial={
                shouldReduceMotion
                  ? { opacity: 1 }
                  : { opacity: 0, y: -10, scale: 0.985 }
              }
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={
                shouldReduceMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: -8, scale: 0.985 }
              }
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="hidden md:block absolute left-5 right-5 lg:left-6 lg:right-6 top-[calc(100%+0.6rem)] z-50 max-w-6xl mx-auto"
            >
              <div className="group/menu relative overflow-hidden rounded-xl border border-[#E5E7EB] bg-white shadow-[0_24px_56px_-12px_rgba(17,24,39,0.18)] p-6">
                {/* Whole-menu cursor-following warm spotlight */}
                {!shouldReduceMotion && (
                  <motion.div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-0 group-hover/menu:opacity-100 transition-opacity duration-300"
                    style={{ background: menuSpotlight }}
                  />
                )}

                <div className="relative z-10 grid grid-cols-3 gap-6 lg:gap-8">
                  {/* COLUMN 1: MONUMENTS & DESTINATIONS */}
                  <motion.div
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2, delay: 0.03 }}
                    className="flex flex-col justify-between space-y-3"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.1em] text-[#C58A24] pb-2 border-b border-[#E5E7EB]">
                        <Compass className="w-3.5 h-3.5 text-[#C58A24]" />
                        <span>Monuments &amp; Destinations</span>
                      </div>

                      <ul className="space-y-0.5 text-xs">
                        <li>
                          <Link
                            href="/destinations"
                            className={cn(
                              "group flex items-center justify-between px-2.5 py-2 rounded-lg font-semibold transition-all duration-200",
                              isActive("/destinations") &&
                                pathname === "/destinations"
                                ? "bg-[#F8F5EE] text-[#111827]"
                                : "text-[#111827] hover:bg-[#F8F5EE] hover:translate-x-0.5"
                            )}
                          >
                            <span>Explore All Destinations</span>
                            <ArrowRight className="w-3.5 h-3.5 text-[#C58A24] group-hover:translate-x-1 transition-transform duration-200" />
                          </Link>
                        </li>
                        {MONUMENT_LINKS.map((item) => {
                          const activeItem = isActive(item.href);
                          return (
                            <li key={item.href}>
                              <Link
                                href={item.href}
                                onMouseEnter={() => setHoveredMonument(item)}
                                onFocus={() => setHoveredMonument(item)}
                                className={cn(
                                  "group flex items-center justify-between px-2.5 py-1.5 rounded-lg transition-all duration-150",
                                  activeItem
                                    ? "bg-[#F8F5EE] text-[#111827] font-medium"
                                    : "text-[#64748B] hover:text-[#111827] hover:bg-[#F8F5EE] hover:translate-x-0.5"
                                )}
                              >
                                <span className="flex items-center gap-2">
                                  <MapPin className="w-3 h-3 text-[#C58A24]/75 group-hover:text-[#C58A24] group-hover:scale-110 transition-all shrink-0" />
                                  <span>{item.name}</span>
                                </span>
                                <ArrowRight className="w-3 h-3 text-[#C58A24] opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-150" />
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    </div>

                    {/* Live Hovered Monument Quick Info Strip */}
                    <div className="pt-2 border-t border-[#F1F5F9]">
                      <div className="px-2.5 py-2 rounded-lg bg-[#FAF8F5] border border-[#E5E7EB]/80">
                        <p className="text-[11px] font-semibold text-[#111827] truncate">
                          {hoveredMonument.name} ·{" "}
                          <span className="font-normal text-[#64748B]">
                            {hoveredMonument.location}
                          </span>
                        </p>
                        <p className="text-[10px] text-[#9A5D14] font-medium mt-0.5 truncate">
                          {hoveredMonument.tag}
                        </p>
                      </div>
                    </div>
                  </motion.div>

                  {/* COLUMN 2: LIVE TELEMETRY & BOOKING */}
                  <motion.div
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2, delay: 0.07 }}
                    className="space-y-3 border-l border-[#F1F5F9] pl-6"
                  >
                    <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.1em] text-[#C58A24] pb-2 border-b border-[#E5E7EB]">
                      <Activity className="w-3.5 h-3.5 text-[#C58A24]" />
                      <span>Live Telemetry &amp; Booking</span>
                    </div>

                    <div className="space-y-2.5">
                      <InteractiveFeatureRow
                        href="/crowd-status"
                        active={isActive("/crowd-status")}
                        shouldReduceMotion={shouldReduceMotion}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-semibold text-[#111827] flex items-center gap-1.5">
                            <Activity className="w-3.5 h-3.5 text-[#C58A24] group-hover:scale-110 transition-transform" />
                            Live Crowd Status
                          </span>
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                            Live
                          </span>
                        </div>
                        <p className="text-[11px] text-[#64748B] leading-snug">
                          Real-time visitor occupancy, queue wait times, and flow rates across sites.
                        </p>
                      </InteractiveFeatureRow>

                      <InteractiveFeatureRow
                        href="/tickets"
                        active={isActive("/tickets")}
                        shouldReduceMotion={shouldReduceMotion}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-semibold text-[#111827] flex items-center gap-1.5">
                            <Ticket className="w-3.5 h-3.5 text-[#C58A24] group-hover:scale-110 transition-transform" />
                            Time Slot Reservations
                          </span>
                          <span className="px-1.5 py-0.5 rounded text-[10px] bg-[#F8F5EE] text-[#9A5D14] border border-[#C58A24]/30 font-semibold">
                            Instant Pass
                          </span>
                        </div>
                        <p className="text-[11px] text-[#64748B] leading-snug">
                          Capacity-governed arrival windows with fast-track digital QR check-in.
                        </p>
                      </InteractiveFeatureRow>

                      <div className="pt-1 border-t border-[#F1F5F9]">
                        <Link
                          href="/about"
                          className={cn(
                            "group flex items-center justify-between px-2.5 py-2 rounded-lg text-xs transition-all duration-150 font-medium",
                            isActive("/about")
                              ? "bg-[#F8F5EE] text-[#111827]"
                              : "text-[#64748B] hover:text-[#111827] hover:bg-[#F8F5EE] hover:translate-x-0.5"
                          )}
                        >
                          <span className="flex items-center gap-2">
                            <Info className="w-3.5 h-3.5 text-[#64748B] group-hover:text-[#C58A24] transition-colors" />
                            <span>Heritage Conservation Framework</span>
                          </span>
                          <ArrowRight className="w-3.5 h-3.5 text-[#C58A24] opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all duration-150" />
                        </Link>
                      </div>
                    </div>
                  </motion.div>

                  {/* COLUMN 3: PORTALS & SUPPORT */}
                  <motion.div
                    initial={shouldReduceMotion ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2, delay: 0.11 }}
                    className="space-y-3 border-l border-[#F1F5F9] pl-6"
                  >
                    <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.1em] text-[#C58A24] pb-2 border-b border-[#E5E7EB]">
                      <User className="w-3.5 h-3.5 text-[#C58A24]" />
                      <span>Portals &amp; Support</span>
                    </div>

                    <div className="space-y-2.5">
                      <InteractiveFeatureRow
                        href="/dashboard"
                        active={isActive("/dashboard")}
                        shouldReduceMotion={shouldReduceMotion}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <div className="p-2 rounded-md bg-[#F8F5EE] text-[#C58A24] border border-[#C58A24]/20 group-hover:scale-105 transition-transform">
                              <User className="w-4 h-4" />
                            </div>
                            <div>
                              <span className="font-semibold text-[#111827] block">
                                Visitor Dashboard
                              </span>
                              <span className="text-[11px] text-[#64748B]">
                                Upcoming visits &amp; booking passes
                              </span>
                            </div>
                          </div>
                          <ArrowRight className="w-3.5 h-3.5 text-[#64748B] group-hover:text-[#C58A24] group-hover:translate-x-1 transition-all duration-200 shrink-0" />
                        </div>
                      </InteractiveFeatureRow>

                      <InteractiveFeatureRow
                        href="/admin"
                        active={isActive("/admin")}
                        shouldReduceMotion={shouldReduceMotion}
                        className={
                          isActive("/admin")
                            ? "!bg-[#111827] !border-[#111827] !text-white"
                            : "hover:!border-[#111827]/35"
                        }
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <div className="p-2 rounded-md bg-[#111827] text-[#C58A24] group-hover:scale-105 transition-transform">
                              <ShieldCheck className="w-4 h-4" />
                            </div>
                            <div>
                              <span
                                className={cn(
                                  "font-semibold block",
                                  isActive("/admin")
                                    ? "text-white"
                                    : "text-[#111827]"
                                )}
                              >
                                Admin Console
                              </span>
                              <span
                                className={cn(
                                  "text-[11px]",
                                  isActive("/admin")
                                    ? "text-slate-300"
                                    : "text-[#64748B]"
                                )}
                              >
                                Tariff management &amp; crowd override
                              </span>
                            </div>
                          </div>
                          <ArrowRight
                            className={cn(
                              "w-3.5 h-3.5 group-hover:translate-x-1 transition-all duration-200 shrink-0",
                              isActive("/admin")
                                ? "text-[#C58A24]"
                                : "text-[#64748B] group-hover:text-[#C58A24]"
                            )}
                          />
                        </div>
                      </InteractiveFeatureRow>

                      <div className="pt-1 border-t border-[#F1F5F9]">
                        <Link
                          href="/contact"
                          className={cn(
                            "group flex items-center justify-between px-2.5 py-2 rounded-lg text-xs transition-all duration-150 font-medium",
                            isActive("/contact")
                              ? "bg-[#F8F5EE] text-[#111827]"
                              : "text-[#64748B] hover:text-[#111827] hover:bg-[#F8F5EE] hover:translate-x-0.5"
                          )}
                        >
                          <span className="flex items-center gap-2">
                            <Phone className="w-3.5 h-3.5 text-[#64748B] group-hover:text-[#C58A24] transition-colors" />
                            <span>Contact &amp; Official Helpline</span>
                          </span>
                          <ArrowRight className="w-3.5 h-3.5 text-[#C58A24] opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all duration-150" />
                        </Link>
                      </div>
                    </div>
                  </motion.div>
                </div>

                {/* Bottom Quick Row: Directorate & Auth */}
                <div className="relative z-10 mt-5 pt-3.5 border-t border-[#E5E7EB] flex items-center justify-between gap-3 text-xs text-[#64748B]">
                  <span className="flex items-center gap-1.5 text-[#9A5D14] font-medium">
                    <Sparkles className="w-3.5 h-3.5 text-[#C58A24]" />
                    National Archaeological &amp; Monument Informatics Directorate
                  </span>

                  {currentUser ? (
                    <div className="flex items-center gap-3">
                      <span className="font-semibold text-[#111827]">
                        {currentUser.full_name}
                      </span>
                      <span className="text-[#E5E7EB]">•</span>
                      <Link
                        href="/dashboard"
                        className="text-[#C58A24] hover:text-[#9A5D14] font-semibold hover:underline"
                      >
                        Dashboard
                      </Link>
                      <span className="text-[#E5E7EB]">•</span>
                      <button
                        type="button"
                        onClick={handleLogout}
                        disabled={loggingOut}
                        className="inline-flex items-center gap-1 text-rose-600 hover:text-rose-800 font-semibold transition-colors cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>{loggingOut ? "Signing out..." : "Sign Out"}</span>
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-4">
                      <Link
                        href="/login"
                        className="text-[#111827] hover:text-[#C58A24] font-semibold transition-colors"
                      >
                        Sign In
                      </Link>
                      <span className="text-[#E5E7EB]">•</span>
                      <Link
                        href="/register"
                        className="text-[#C58A24] hover:text-[#9A5D14] font-semibold transition-colors"
                      >
                        Register Explorer Account
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* MOBILE SLIDE-IN NAVIGATION DRAWER (< md) */}
        <AnimatePresence>
          {navMenuOpen && (
            <div className="md:hidden">
              {/* Backdrop Scrim */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                onClick={() => setNavMenuOpen(false)}
                className="fixed inset-0 top-14 bg-slate-950/35 backdrop-blur-xs z-40"
                aria-hidden="true"
              />

              {/* Slide-in Drawer */}
              <motion.nav
                aria-label="Mobile Navigation"
                initial={shouldReduceMotion ? { opacity: 1 } : { x: "100%" }}
                animate={{ x: 0 }}
                exit={shouldReduceMotion ? { opacity: 0 } : { x: "100%" }}
                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                className="fixed top-14 right-0 bottom-0 w-[86vw] max-w-sm bg-white border-l border-[#E5E7EB] shadow-2xl z-50 overflow-y-auto p-5 space-y-6"
              >
                {/* Section 1: Monuments & Destinations */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#C58A24] pb-1.5 border-b border-[#E5E7EB]">
                    <Compass className="w-3.5 h-3.5" />
                    <span>Monuments &amp; Destinations</span>
                  </div>
                  <div className="space-y-1">
                    <Link
                      href="/destinations"
                      className="flex items-center justify-between min-h-[44px] px-3 rounded-lg bg-[#F8F5EE] text-[#111827] text-xs font-semibold"
                    >
                      <span>Explore All Destinations</span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#C58A24]" />
                    </Link>
                    {MONUMENT_LINKS.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        className="flex items-center justify-between min-h-[44px] px-3 rounded-lg text-xs text-[#475569] hover:bg-[#F8F5EE] hover:text-[#111827]"
                      >
                        <span className="flex items-center gap-2">
                          <MapPin className="w-3.5 h-3.5 text-[#C58A24] shrink-0" />
                          <span>{item.name}</span>
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 text-[#94A3B8]" />
                      </Link>
                    ))}
                  </div>
                </div>

                {/* Section 2: Live Telemetry & Booking */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#C58A24] pb-1.5 border-b border-[#E5E7EB]">
                    <Activity className="w-3.5 h-3.5" />
                    <span>Live Telemetry &amp; Booking</span>
                  </div>
                  <div className="space-y-1.5">
                    <Link
                      href="/crowd-status"
                      className="flex items-center justify-between min-h-[44px] px-3 py-2 rounded-lg border border-[#E5E7EB] bg-white text-xs font-semibold text-[#111827]"
                    >
                      <span className="flex items-center gap-2">
                        <Activity className="w-4 h-4 text-[#C58A24]" />
                        <span>Live Crowd Status</span>
                      </span>
                      <span className="px-1.5 py-0.5 rounded text-[10px] bg-emerald-50 text-emerald-700 font-semibold">
                        Live
                      </span>
                    </Link>
                    <Link
                      href="/tickets"
                      className="flex items-center justify-between min-h-[44px] px-3 py-2 rounded-lg border border-[#E5E7EB] bg-white text-xs font-semibold text-[#111827]"
                    >
                      <span className="flex items-center gap-2">
                        <Ticket className="w-4 h-4 text-[#C58A24]" />
                        <span>Time Slot Reservations</span>
                      </span>
                      <span className="px-1.5 py-0.5 rounded text-[10px] bg-[#F8F5EE] text-[#9A5D14] font-semibold">
                        Instant Pass
                      </span>
                    </Link>
                    <Link
                      href="/about"
                      className="flex items-center gap-2 min-h-[44px] px-3 rounded-lg text-xs text-[#475569] hover:bg-[#F8F5EE]"
                    >
                      <Info className="w-4 h-4 text-[#64748B]" />
                      <span>Heritage Conservation Framework</span>
                    </Link>
                  </div>
                </div>

                {/* Section 3: Portals & Support */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#C58A24] pb-1.5 border-b border-[#E5E7EB]">
                    <User className="w-3.5 h-3.5" />
                    <span>Portals &amp; Support</span>
                  </div>
                  <div className="space-y-1.5">
                    <Link
                      href="/dashboard"
                      className="flex items-center justify-between min-h-[44px] px-3 rounded-lg border border-[#E5E7EB] text-xs font-semibold text-[#111827]"
                    >
                      <span className="flex items-center gap-2">
                        <User className="w-4 h-4 text-[#C58A24]" />
                        <span>Visitor Dashboard</span>
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#94A3B8]" />
                    </Link>
                    <Link
                      href="/admin"
                      className="flex items-center justify-between min-h-[44px] px-3 rounded-lg border border-[#E5E7EB] text-xs font-semibold text-[#111827]"
                    >
                      <span className="flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4 text-[#111827]" />
                        <span>Admin Console</span>
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#94A3B8]" />
                    </Link>
                    <Link
                      href="/contact"
                      className="flex items-center gap-2 min-h-[44px] px-3 rounded-lg text-xs text-[#475569] hover:bg-[#F8F5EE]"
                    >
                      <Phone className="w-4 h-4 text-[#64748B]" />
                      <span>Contact &amp; Official Helpline</span>
                    </Link>
                  </div>
                </div>

                {/* Auth Footer */}
                <div className="pt-4 border-t border-[#E5E7EB] space-y-2 text-xs">
                  {currentUser ? (
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-[#111827]">
                        {currentUser.full_name}
                      </span>
                      <button
                        type="button"
                        onClick={handleLogout}
                        disabled={loggingOut}
                        className="min-h-[44px] px-3 text-rose-600 font-semibold"
                      >
                        {loggingOut ? "Signing out..." : "Sign Out"}
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-2">
                      <Link
                        href="/login"
                        className="flex items-center justify-center min-h-[44px] rounded-lg border border-[#E5E7EB] font-semibold text-[#111827]"
                      >
                        Sign In
                      </Link>
                      <Link
                        href="/register"
                        className="flex items-center justify-center min-h-[44px] rounded-lg bg-[#111827] font-semibold text-white"
                      >
                        Register
                      </Link>
                    </div>
                  )}
                </div>
              </motion.nav>
            </div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
};
