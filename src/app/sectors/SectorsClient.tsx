"use client";

import React, { useEffect } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import {
  FaArrowRight,
  FaAward,
  FaBolt,
  FaBuilding,
  FaCheck,
  FaFlask,
  FaHome,
  FaHospital,
  FaIndustry,
  FaPaperPlane,
  FaServer,
  FaShieldAlt,
  FaSun,
  FaTools,
  FaWarehouse,
  FaWater,
} from "react-icons/fa";
import type { IconType } from "react-icons";
import type { SectorsPageContent } from "@/lib/sectorsPageContent";

const SECTOR_ICONS: Record<string, IconType> = {
  FaHome,
  FaBuilding,
  FaIndustry,
  FaFlask,
  FaHospital,
  FaServer,
  FaSun,
  FaWarehouse,
  FaBolt,
  FaWater,
  FaShieldAlt,
  FaTools,
};

interface ThemePalette {
  panelBg: string;
  glow: string;
  badgeBg: string;
  borderAccent: string;
  checkBg: string;
  dot: string;
}

const THEME_PALETTES: Record<string, ThemePalette> = {
  emerald: {
    panelBg: "from-emerald-50/90 via-teal-50/50 to-white",
    glow: "bg-emerald-400/15",
    badgeBg: "bg-emerald-50 text-emerald-800 border-emerald-200/80",
    borderAccent: "border-emerald-500",
    checkBg: "bg-emerald-500/15 text-emerald-700",
    dot: "bg-emerald-500",
  },
  blue: {
    panelBg: "from-blue-50/90 via-indigo-50/50 to-white",
    glow: "bg-blue-500/15",
    badgeBg: "bg-blue-50 text-blue-800 border-blue-200/80",
    borderAccent: "border-blue-600",
    checkBg: "bg-blue-500/15 text-blue-700",
    dot: "bg-blue-600",
  },
  amber: {
    panelBg: "from-amber-50/90 via-yellow-50/50 to-white",
    glow: "bg-amber-500/15",
    badgeBg: "bg-amber-50 text-amber-800 border-amber-200/80",
    borderAccent: "border-accent",
    checkBg: "bg-amber-500/15 text-amber-700",
    dot: "bg-accent",
  },
  indigo: {
    panelBg: "from-indigo-50/90 via-violet-50/50 to-white",
    glow: "bg-indigo-500/15",
    badgeBg: "bg-indigo-50 text-indigo-800 border-indigo-200/80",
    borderAccent: "border-indigo-600",
    checkBg: "bg-indigo-500/15 text-indigo-700",
    dot: "bg-indigo-600",
  },
  cyan: {
    panelBg: "from-cyan-50/90 via-sky-50/50 to-white",
    glow: "bg-cyan-500/15",
    badgeBg: "bg-cyan-50 text-cyan-800 border-cyan-200/80",
    borderAccent: "border-cyan-600",
    checkBg: "bg-cyan-500/15 text-cyan-700",
    dot: "bg-cyan-600",
  },
};

interface SectorsClientProps {
  content: SectorsPageContent;
}

export default function SectorsClient({ content }: SectorsClientProps) {
  useEffect(() => {
    const hash = window.location.hash;
    if (hash) {
      const element = document.getElementById(hash.substring(1));
      if (element) {
        setTimeout(() => {
          element.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 250);
      }
    }
  }, []);

  const scrollToSector = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen">
      {/* 1. Header Banner */}
      <section className="bg-brand-950 text-white py-16 sm:py-24 relative overflow-hidden border-b border-brand-900">
        {/* Decorative Engineering Grid & Glows */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f1e36_1px,transparent_1px),linear-gradient(to_bottom,#0f1e36_1px,transparent_1px)] bg-[size:3.5rem_3.5rem] opacity-35" />
        <div className="absolute -top-24 left-1/4 w-[440px] h-[440px] bg-accent/15 rounded-full blur-[130px] pointer-events-none" />
        <div className="absolute -bottom-24 right-1/4 w-[380px] h-[380px] bg-blue-500/10 rounded-full blur-[120px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10 flex flex-col items-center gap-5">
          {content.heroBadge && (
            <span className="inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.2em] text-accent bg-white/5 backdrop-blur-md px-4 py-1.5 rounded-full border border-white/10 shadow-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
              <span>{content.heroBadge}</span>
            </span>
          )}

          <h1 className="font-heading text-3xl sm:text-5xl lg:text-[3.25rem] font-extrabold tracking-tight leading-[1.12] max-w-4xl">
            {content.heroTitle}
          </h1>

          {content.heroSubtitle && (
            <p className="text-slate-300/90 text-sm sm:text-base max-w-2xl leading-relaxed">
              {content.heroSubtitle}
            </p>
          )}

          {/* Interactive Sector Quick-Jump Pills */}
          {content.sectors.length > 0 && (
            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-3">
              {content.sectors.map((sec, idx) => {
                const NavIcon = SECTOR_ICONS[sec.icon] || FaBuilding;
                return (
                  <button
                    key={`nav-${sec.id}-${idx}`}
                    type="button"
                    onClick={() => scrollToSector(sec.id)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 hover:bg-accent hover:text-brand-950 text-slate-200 border border-white/10 hover:border-accent text-xs font-bold transition-all duration-200 shadow-sm backdrop-blur-sm"
                  >
                    <NavIcon className="text-[12px]" />
                    <span>{sec.title}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* 2. Sectors Breakdown */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 flex flex-col gap-12 sm:gap-16">
        {content.sectors.map((sector, sIdx) => {
          const isEven = sIdx % 2 === 0;
          const IconComp = SECTOR_ICONS[sector.icon] || FaBuilding;
          const palette = THEME_PALETTES[sector.themeColor] || THEME_PALETTES.blue;
          const sectorNumber = String(sIdx + 1).padStart(2, "0");

          return (
            <motion.article
              key={`${sector.id}-${sIdx}`}
              id={sector.id}
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.45 }}
              className="scroll-mt-24 bg-white rounded-[30px] border border-slate-200/90 shadow-[0_18px_50px_-20px_rgba(4,16,34,0.12)] hover:shadow-[0_24px_65px_-18px_rgba(4,16,34,0.18)] transition-shadow duration-300 overflow-hidden grid grid-cols-1 lg:grid-cols-12"
            >
              {/* Left/Right Main Technical Overview */}
              <div
                className={`p-7 sm:p-10 lg:p-12 lg:col-span-7 flex flex-col justify-center gap-6 ${
                  !isEven && "lg:order-2"
                }`}
              >
                {/* Title & Icon Header */}
                <div className="flex items-start gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-brand-950 text-accent flex items-center justify-center shadow-lg shadow-brand-950/15 shrink-0 ring-4 ring-slate-100">
                    <IconComp className="text-2xl" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1.5">
                      <span
                        className={`text-[10px] font-extrabold uppercase tracking-[0.18em] px-2.5 py-0.5 rounded-full border ${palette.badgeBg}`}
                      >
                        Sector {sectorNumber}
                      </span>
                    </div>
                    <h2 className="font-heading font-extrabold text-brand-950 text-2xl sm:text-[1.85rem] tracking-tight leading-tight">
                      {sector.title}
                    </h2>
                    {sector.subtitle && (
                      <p className="text-slate-500 text-xs sm:text-sm font-semibold mt-1">
                        {sector.subtitle}
                      </p>
                    )}
                  </div>
                </div>

                {/* Highlighted Description */}
                {sector.description && (
                  <p
                    className={`text-slate-600 text-sm sm:text-[15px] leading-relaxed bg-slate-50/90 border-l-4 ${palette.borderAccent} px-4 py-3.5 rounded-r-2xl`}
                  >
                    {sector.description}
                  </p>
                )}

                {/* Core Technical Specifications */}
                {sector.specs.length > 0 && (
                  <div className="flex flex-col gap-3 pt-1">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                      <h3 className="font-heading font-extrabold text-xs text-brand-950 uppercase tracking-[0.16em]">
                        Core Technical Specifications
                      </h3>
                      <span className="text-[11px] font-bold text-slate-400">
                        {sector.specs.length} Systems
                      </span>
                    </div>

                    <ul className="grid grid-cols-1 gap-2.5">
                      {sector.specs.map((spec, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-3 p-2.5 rounded-xl bg-slate-50/60 hover:bg-slate-50 border border-slate-100 hover:border-slate-200 transition-colors text-xs sm:text-sm text-slate-700 leading-relaxed"
                        >
                          <span
                            className={`w-5 h-5 rounded-md ${palette.checkBg} flex items-center justify-center shrink-0 mt-0.5`}
                          >
                            <FaCheck className="text-[10px]" />
                          </span>
                          <span>{spec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Right/Left Meta Column */}
              <div
                className={`lg:col-span-5 bg-gradient-to-br ${palette.panelBg} p-7 sm:p-10 lg:p-11 border-t lg:border-t-0 ${
                  isEven ? "lg:border-l" : "lg:order-1 lg:border-r"
                } border-slate-200/80 flex flex-col justify-between gap-7 relative overflow-hidden`}
              >
                <div
                  className={`absolute -right-14 -top-14 w-48 h-48 rounded-full ${palette.glow} blur-3xl pointer-events-none`}
                />

                <div className="space-y-7 relative z-10">
                  {/* Project References */}
                  {sector.projects.length > 0 && (
                    <div className="flex flex-col gap-3">
                      <div className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full ${palette.dot}`} />
                        <span className="text-[11px] font-extrabold tracking-[0.18em] text-brand-950 uppercase">
                          Key Project References
                        </span>
                      </div>

                      <div className="flex flex-col gap-2.5">
                        {sector.projects.map((proj, pIdx) => (
                          <div
                            key={pIdx}
                            className="bg-white/95 hover:bg-white p-3.5 sm:p-4 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex items-center justify-between gap-3 group"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="w-8 h-8 rounded-xl bg-brand-950/5 text-brand-900 flex items-center justify-center shrink-0 group-hover:bg-accent group-hover:text-brand-950 transition-colors">
                                <FaAward className="text-xs" />
                              </div>
                              <div className="flex flex-col min-w-0">
                                <span className="text-xs sm:text-[13px] font-bold text-brand-950 leading-snug">
                                  {proj}
                                </span>
                                <span className="text-[10px] text-slate-400 uppercase font-semibold tracking-wider mt-0.5">
                                  Elite Project Scope
                                </span>
                              </div>
                            </div>
                            <FaArrowRight className="text-[10px] text-slate-300 group-hover:text-brand-950 group-hover:translate-x-0.5 transition-all shrink-0" />
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Compliance Codes */}
                  {sector.standards.length > 0 && (
                    <div className="flex flex-col gap-3">
                      <div className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full ${palette.dot}`} />
                        <span className="text-[11px] font-extrabold tracking-[0.18em] text-brand-950 uppercase">
                          Sector Compliance Codes
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {sector.standards.map((std, idx) => (
                          <span
                            key={idx}
                            className="text-[11px] sm:text-xs font-bold text-brand-950 bg-white/95 hover:bg-white px-3.5 py-2 rounded-xl border border-slate-200/90 hover:border-accent/60 shadow-xs transition-colors flex items-center gap-2"
                          >
                            <span className={`w-1.5 h-1.5 rounded-full ${palette.dot} shrink-0`} />
                            <span>{std}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Direct Sector CTA Footer */}
                <div className="relative z-10 pt-5 border-t border-slate-200/70 flex items-center justify-between gap-3">
                  <span className="text-xs font-semibold text-slate-500">
                    Tailored BOQ &amp; MEP Engineering
                  </span>
                  <Link
                    href="/contact?type=quotation"
                    className="inline-flex items-center gap-1.5 text-xs font-extrabold text-brand-950 hover:text-amber-700 transition-colors group"
                  >
                    <span>Request Quote</span>
                    <FaArrowRight className="text-[10px] group-hover:translate-x-0.5 transition-transform" />
                  </Link>
                </div>
              </div>
            </motion.article>
          );
        })}
      </section>

      {/* 3. Footer B2B Callout */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
        <div className="bg-brand-950 text-white rounded-[32px] p-8 sm:p-12 relative overflow-hidden flex flex-col lg:flex-row justify-between items-center gap-8 shadow-2xl border border-brand-900">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f1e36_1px,transparent_1px),linear-gradient(to_bottom,#0f1e36_1px,transparent_1px)] bg-[size:3.5rem_3.5rem] opacity-25" />
          <div className="absolute -right-20 -bottom-20 w-72 h-72 bg-accent/15 rounded-full blur-[90px] pointer-events-none" />

          <div className="flex flex-col gap-3 max-w-xl text-center lg:text-left relative z-10">
            <span className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-accent">
              Engineering Consultation
            </span>
            <h3 className="font-heading font-extrabold text-2xl sm:text-3xl text-white tracking-tight">
              {content.ctaTitle}
            </h3>
            {content.ctaDescription && (
              <p className="text-slate-300/90 text-sm leading-relaxed">
                {content.ctaDescription}
              </p>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-3.5 relative z-10 shrink-0 w-full sm:w-auto">
            <Link
              href={content.ctaPrimaryHref || "/contact?type=consultation"}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-accent hover:bg-amber-400 text-brand-950 font-extrabold text-xs px-6 py-4 rounded-xl shadow-lg shadow-amber-500/20 transition-all active:scale-95"
            >
              <span>{content.ctaPrimaryText || "Get Free Consultation"}</span>
              <FaArrowRight className="text-[11px]" />
            </Link>

            <Link
              href={content.ctaSecondaryHref || "/contact"}
              className="w-full sm:w-auto text-center inline-flex items-center justify-center gap-2 bg-white/5 hover:bg-white/10 text-white font-bold text-xs px-6 py-4 rounded-xl transition-all duration-200 border border-white/15 backdrop-blur-sm"
            >
              <FaPaperPlane className="text-xs text-accent" />
              <span>{content.ctaSecondaryText || "Submit BOQ Requirements"}</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
