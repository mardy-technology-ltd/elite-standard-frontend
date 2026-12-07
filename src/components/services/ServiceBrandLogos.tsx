"use client";

import React from "react";
import Image from "next/image";
import { BrandLogoItem } from "@/lib/mockData";
import { FaBuilding, FaHandshake } from "react-icons/fa";

interface ServiceBrandLogosProps {
  brands?: BrandLogoItem[];
  compact?: boolean;
}

export default function ServiceBrandLogos({
  brands,
  compact = false,
}: ServiceBrandLogosProps) {
  const validBrands = Array.isArray(brands)
    ? brands.filter((b) => b && (b.logo?.trim() || b.name?.trim()))
    : [];

  if (validBrands.length === 0) {
    return null;
  }

  const clients = validBrands.filter((b) => b.category === "client");
  const partners = validBrands.filter((b) => b.category !== "client");
  const cardWidthClass =
    "w-[calc((100%-1rem)/2)] sm:w-[calc((100%-2.5rem)/3)] md:w-[calc((100%-3.75rem)/4)] lg:w-[calc((100%-6.25rem)/6)] min-w-0";

  return (
    <section
      className={`${
        compact ? "pb-12 sm:pb-14 pt-2" : "pb-14 sm:pb-16 pt-4"
      } bg-slate-50 text-brand-950`}
    >
      <div className="max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-10 2xl:px-12 space-y-12">
        {/* Part A: Corporate Clients & Institutions */}
        {clients.length > 0 && (
          <div className="pt-10 border-t border-slate-200/90">
            <div className="text-center mb-8">
              <span className="text-xs font-extrabold text-slate-600 uppercase tracking-widest flex items-center justify-center gap-2">
                <FaBuilding className="text-accent text-sm" />
                <span>Trusted by Leading Corporations &amp; Institutions</span>
              </span>
            </div>

            <div className="flex flex-wrap justify-center gap-4 sm:gap-5">
              {clients.map((client, idx) => (
                <div
                  key={client.id || `${client.name}-${idx}`}
                  className={`${cardWidthClass} group bg-white p-4 rounded-2xl border border-slate-200/90 shadow-sm hover:shadow-lg hover:border-accent/50 hover:-translate-y-1 transition-all duration-300 flex flex-col items-center justify-center min-h-[118px] text-center`}
                >
                  <div className="w-full h-14 relative flex items-center justify-center mb-2 px-1">
                    {client.logo?.trim() ? (
                      <Image
                        src={client.logo}
                        alt={client.name}
                        fill
                        unoptimized
                        className="object-contain p-1 transition-all duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <span className="font-heading font-black text-sm text-brand-950 uppercase tracking-wider">
                        {client.monogram || client.name.slice(0, 3)}
                      </span>
                    )}
                  </div>
                  <span
                    className="text-[11px] font-bold text-brand-950 line-clamp-1 leading-tight group-hover:text-brand-800 transition-colors"
                    title={client.name}
                  >
                    {client.name}
                  </span>
                  {client.type?.trim() && (
                    <span
                      className="text-[9px] text-slate-500 line-clamp-1 mt-0.5 font-medium"
                      title={client.type}
                    >
                      {client.type}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Part B: Official Brand & OEM Equipment Partners */}
        {partners.length > 0 && (
          <div className="pt-10 border-t border-slate-200/90">
            <div className="text-center mb-8">
              <span className="text-xs font-extrabold text-slate-600 uppercase tracking-widest flex items-center justify-center gap-2">
                <FaHandshake className="text-accent text-sm" />
                <span>Official Brand &amp; OEM Equipment Partners</span>
              </span>
            </div>

            <div className="flex flex-wrap justify-center gap-4 sm:gap-5">
              {partners.map((partner, idx) => (
                <div
                  key={partner.id || `${partner.name}-${idx}`}
                  className={`${cardWidthClass} group bg-white hover:bg-amber-50/30 border border-slate-200/90 hover:border-accent/60 p-4 sm:p-5 rounded-2xl text-center transition-all duration-300 shadow-sm hover:shadow-lg hover:-translate-y-1 flex flex-col items-center justify-center min-h-[96px]`}
                >
                  {partner.logo?.trim() ? (
                    <div className="w-full h-10 relative mb-1.5">
                      <Image
                        src={partner.logo}
                        alt={partner.name}
                        fill
                        unoptimized
                        className="object-contain p-0.5 transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                  ) : (
                    <span className="font-heading font-black text-base sm:text-lg text-brand-950 group-hover:text-accent tracking-wider uppercase transition-colors block">
                      {partner.name}
                    </span>
                  )}
                  {partner.type?.trim() && (
                    <span className="text-[10px] text-slate-500 group-hover:text-slate-700 font-medium block mt-1 line-clamp-1">
                      {partner.type}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
