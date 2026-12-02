import React from "react";
import Link from "next/link";
import { Phone } from "lucide-react";

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-950 text-slate-400 border-t border-amber-900/30 py-2.5 sm:py-3">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row items-center justify-between gap-2 text-[11px]">
        {/* Brand + Copyright */}
        <div className="flex items-center gap-2.5 shrink-0">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-6 h-6 rounded-md overflow-hidden border border-amber-500/30 bg-[#FAF8F5] shrink-0">
              <img
                src="/images/heritage-guard-icon.jpg"
                alt="Heritage Guard Logo"
                className="w-full h-full object-cover"
              />
            </div>
            <span className="font-serif font-bold text-xs text-white group-hover:text-amber-300 transition-colors">
              Heritage Guard
            </span>
          </Link>
          <span className="text-slate-700">•</span>
          <span className="text-slate-400">
            © {new Date().getFullYear()} Directorate
          </span>
        </div>

        {/* Clean Inline Links */}
        <nav className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
          <Link href="/destinations" className="hover:text-amber-300 transition-colors">
            Destinations
          </Link>
          <Link href="/crowd-status" className="hover:text-amber-300 transition-colors">
            Crowd Status
          </Link>
          <Link href="/tickets" className="hover:text-amber-300 transition-colors">
            Book Tickets
          </Link>
          <Link href="/about" className="hover:text-amber-300 transition-colors">
            About
          </Link>
          <Link href="/contact" className="hover:text-amber-300 transition-colors">
            Contact
          </Link>
          <Link href="/dashboard" className="hover:text-amber-300 transition-colors">
            Dashboard
          </Link>
          <Link href="/admin" className="hover:text-amber-300 transition-colors">
            Admin
          </Link>
        </nav>

        {/* Compact Helpline */}
        <div className="inline-flex items-center gap-1.5 text-amber-400/90 shrink-0">
          <Phone className="w-3 h-3 text-amber-500" />
          <span>+91 (011) 2307-5500</span>
        </div>
      </div>
    </footer>
  );
};
