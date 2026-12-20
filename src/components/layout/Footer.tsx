"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { servicesData } from "@/lib/mockData";
import {
  FaPhoneAlt,
  FaEnvelope,
  FaMapMarkerAlt,
  FaLinkedinIn,
  FaFacebookF,
  FaTwitter,
  FaYoutube,
  FaPaperPlane,
  FaCheckCircle,
  FaShieldAlt,
  FaDownload,
} from "react-icons/fa";

interface FooterCoreLink {
  title: string;
  href: string;
  category: string;
}

const PILLAR_ORDER: Record<string, number> = {
  mechanical: 0,
  electrical: 1,
  plumbing: 2,
};

function formatFooterServiceTitle(title: string): string {
  return String(title || "").replace(/\s*[-–—]\s*[A-Z0-9]{2,8}$/, "").trim();
}

const DEFAULT_FOOTER_CORE_SERVICES: FooterCoreLink[] = [
  { title: "Heating, Ventilation & Air Conditioning", href: "/services/mechanical/hvac", category: "mechanical" },
  { title: "Fire Detection & Protection System", href: "/services/mechanical/fdps", category: "mechanical" },
  { title: "Gas & Utility Distribution System", href: "/services/mechanical/guds", category: "mechanical" },
  { title: "Power Distribution & Control Panel", href: "/services/electrical/pdcp", category: "electrical" },
  { title: "Energy-Efficient Lighting Systems", href: "/services/electrical/eels", category: "electrical" },
  { title: "Industrial and Building Automation", href: "/services/electrical/iba", category: "electrical" },
  { title: "Water Supply & Drainage System", href: "/services/plumbing/wsds", category: "plumbing" },
  { title: "Water Treatment Solutions", href: "/services/plumbing/wts", category: "plumbing" },
  { title: "Rainwater Harvesting Systems", href: "/services/plumbing/rhs", category: "plumbing" },
];

export default function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [statusMsg, setStatusMsg] = useState("");
  const [coreLinks, setCoreLinks] = useState<FooterCoreLink[]>(DEFAULT_FOOTER_CORE_SERVICES);

  useEffect(() => {
    fetch("/api/services", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data?.success || !Array.isArray(data.services)) return;
        const hiddenSet = new Set<string>(
          Array.isArray(data.disabledSlugs)
            ? data.disabledSlugs.map((s: string) => String(s).toLowerCase())
            : []
        );

        const dbCores = data.services.filter(
          (s: any) => !String(s?.code || "").startsWith("ESL-MEP-")
        );

        const merged: FooterCoreLink[] = [];
        const seenSlugs = new Set<string>();

        servicesData.forEach((mockCore) => {
          const lowerSlug = mockCore.slug.toLowerCase();
          if (hiddenSet.has(lowerSlug)) return;
          const dbMatch = dbCores.find(
            (r: any) =>
              String(r.slug || "").toLowerCase() === lowerSlug ||
              String(r.code || "").toUpperCase() === mockCore.code.toUpperCase()
          );
          const effective = dbMatch || mockCore;
          const cat = String(effective.category || mockCore.category || "mechanical").toLowerCase();
          const slug = String(effective.slug || mockCore.slug);
          seenSlugs.add(lowerSlug);
          merged.push({
            title: formatFooterServiceTitle(effective.title),
            href: `/services/${cat}/${slug}`,
            category: cat,
          });
        });

        dbCores.forEach((dbCustom: any) => {
          const lowerSlug = String(dbCustom.slug || "").toLowerCase();
          if (!lowerSlug || seenSlugs.has(lowerSlug) || hiddenSet.has(lowerSlug)) return;
          seenSlugs.add(lowerSlug);
          const cat = String(dbCustom.category || "electrical").toLowerCase();
          merged.push({
            title: formatFooterServiceTitle(dbCustom.title),
            href: `/services/${cat}/${dbCustom.slug}`,
            category: cat,
          });
        });

        merged.sort(
          (a, b) => (PILLAR_ORDER[a.category] ?? 99) - (PILLAR_ORDER[b.category] ?? 99)
        );
        if (merged.length > 0) {
          setCoreLinks(merged);
        }
      })
      .catch(() => {});
  }, []);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes("@")) {
      setError("Please enter a valid email address");
      return;
    }
    setError("");
    setLoading(true);
    setStatusMsg("");

    try {
      const res = await fetch("/api/newsletter/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, source: "footer" }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to subscribe. Please try again.");
      } else {
        setSubscribed(true);
        setStatusMsg(data.message || "Thank you for subscribing!");
        setEmail("");
        setTimeout(() => {
          setSubscribed(false);
          setStatusMsg("");
        }, 5000);
      }
    } catch (err) {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <footer className="bg-brand-950 text-slate-300 pt-16 pb-8 border-t border-brand-900 transition-colors">
      <div className="max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-10 2xl:px-12">
        {/* Main Footer Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-slate-800/80">
          {/* Column 1: Brand Info & Accreditation (Col span 2 on lg) */}
          <div className="lg:col-span-2 flex flex-col gap-5">
            <Link href="/" className="flex items-center gap-4 group shrink-0">
              {/* Prominent White Background Badge (Enlarged to 80px) */}
              <div className="w-16 h-16 sm:w-20 sm:h-20 shrink-0 bg-white p-2.5 rounded-2xl shadow-lg border border-white/30 flex items-center justify-center group-hover:scale-105 transition-transform duration-200">
                <Image
                  src="/assets/logo.svg"
                  alt="Elite Standard Limited Logo"
                  width={80}
                  height={80}
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="flex flex-col justify-center">
                <span className="font-heading font-extrabold text-xl sm:text-2xl text-white tracking-tight leading-none group-hover:text-accent transition-colors">
                  ELITE STANDARD LIMITED
                </span>
                <span className="text-[10px] sm:text-xs font-semibold tracking-widest text-slate-400 uppercase mt-1.5 animate-pulse">
                  Drive for Innovation & Excellence
                </span>
              </div>
            </Link>

            <p className="text-slate-400 text-sm leading-relaxed max-w-md">
              Elite Standard Limited is a premier engineering solutions provider specializing in comprehensive MEP (Mechanical, Electrical & Plumbing) design, HVAC, fire protection, industrial automation, and power distribution systems.
            </p>

            <a
              href="/elite-standard-profile.pdf"
              download="Elite_Standard_Limited_Profile.pdf"
              className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-accent hover:text-white transition-colors bg-brand-900 border border-brand-800 hover:border-brand-700 px-4 py-2.5 rounded-lg shadow w-fit"
            >
              <FaDownload className="text-xs shrink-0" />
              <span>Download Company Profile (PDF)</span>
            </a>

            {/* Social Icons */}
            <div className="flex items-center gap-3 pt-2">
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="w-9 h-9 rounded-lg bg-brand-900 hover:bg-accent hover:text-brand-950 flex items-center justify-center transition-all duration-200"
              >
                <FaLinkedinIn className="text-sm" />
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="w-9 h-9 rounded-lg bg-brand-900 hover:bg-accent hover:text-brand-950 flex items-center justify-center transition-all duration-200"
              >
                <FaFacebookF className="text-sm" />
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Twitter"
                className="w-9 h-9 rounded-lg bg-brand-900 hover:bg-accent hover:text-brand-950 flex items-center justify-center transition-all duration-200"
              >
                <FaTwitter className="text-sm" />
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube"
                className="w-9 h-9 rounded-lg bg-brand-900 hover:bg-accent hover:text-brand-950 flex items-center justify-center transition-all duration-200"
              >
                <FaYoutube className="text-sm" />
              </a>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div className="flex flex-col gap-4">
            <h3 className="font-heading font-bold text-white text-base tracking-wide border-l-2 border-accent pl-3">
              Company
            </h3>
            <ul className="flex flex-col gap-2.5 text-sm text-slate-400">
              <li>
                <Link href="/about" className="hover:text-accent transition-colors">
                  About Elite Standard
                </Link>
              </li>
              <li>
                <Link href="/sectors" className="hover:text-accent transition-colors">
                  Industries & Sectors
                </Link>
              </li>
              <li>
                <Link href="/projects" className="hover:text-accent transition-colors">
                  Featured Projects
                </Link>
              </li>
              <li>
                <Link href="/products" className="hover:text-accent transition-colors">
                  Engineering Products
                </Link>
              </li>
              <li>
                <Link href="/career" className="hover:text-accent transition-colors">
                  Careers & Hiring
                </Link>
              </li>
              <li>
                <Link href="/newsletter" className="hover:text-accent transition-colors">
                  Newsletter & Bulletins
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-accent transition-colors">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Core MEP Services */}
          <div className="flex flex-col gap-4">
            <h3 className="font-heading font-bold text-white text-base tracking-wide border-l-2 border-accent pl-3">
              Core Services
            </h3>
            <ul className="flex flex-col gap-2.5 text-sm text-slate-400">
              {coreLinks.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="hover:text-accent transition-colors">
                    {item.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Newsletter & Direct Contact */}
          <div className="flex flex-col gap-4">
            <h3 className="font-heading font-bold text-white text-base tracking-wide border-l-2 border-accent pl-3">
              Stay Updated
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Subscribe to receive engineering updates, technical insights, and company news.
            </p>

            <form onSubmit={handleSubscribe} className="flex flex-col gap-2">
              <div className="relative">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your work email"
                  className="w-full bg-brand-900 border border-slate-700/80 rounded-lg px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-accent transition-colors"
                />
                <button
                  type="submit"
                  disabled={loading}
                  aria-label="Subscribe to newsletter"
                  className="absolute right-1.5 top-1.5 bottom-1.5 bg-accent hover:bg-amber-600 disabled:opacity-60 text-brand-950 px-3 rounded-md font-bold text-xs flex items-center justify-center transition-colors"
                >
                  {loading ? (
                    <div className="w-3.5 h-3.5 border-2 border-brand-950 border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <FaPaperPlane className="text-xs" />
                  )}
                </button>
              </div>

              {error && <span className="text-[11px] text-red-400 font-medium">{error}</span>}
              {subscribed && (
                <div className="flex items-center gap-1.5 text-[11px] text-emerald-400 font-medium">
                  <FaCheckCircle className="shrink-0" />
                  <span>{statusMsg || "Thank you for subscribing!"}</span>
                </div>
              )}
            </form>

            <div className="pt-2 flex flex-col gap-2 text-xs text-slate-400">
              <div className="flex items-start gap-2.5">
                <FaMapMarkerAlt className="text-accent text-sm mt-0.5 shrink-0" />
                <span>House: 187/9, Kamal Soroni Road, Amtola, Dhaka-1216, Bangladesh</span>
              </div>
              <div className="flex items-center gap-2.5">
                <FaPhoneAlt className="text-accent text-xs shrink-0" />
                <a href="tel:+8801313663311" className="hover:text-accent transition-colors">+880 1313-663311</a>
              </div>
              <div className="flex items-center gap-2.5">
                <FaEnvelope className="text-accent text-xs shrink-0" />
                <a href="mailto:elitestandardlimited@gmail.com" className="hover:text-accent transition-colors">elitestandardlimited@gmail.com</a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>&copy; {new Date().getFullYear()} Elite Standard Limited. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <Link href="/privacy" className="hover:text-slate-300 transition-colors">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-slate-300 transition-colors">
              Terms of Service
            </Link>
            <Link href="/sitemap" className="hover:text-slate-300 transition-colors">
              Sitemap
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
