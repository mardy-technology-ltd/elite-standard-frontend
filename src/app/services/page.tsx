"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ServiceItem } from "@/lib/mockData";
import {
  FaSnowflake,
  FaFireExtinguisher,
  FaBolt,
  FaMicrochip,
  FaLightbulb,
  FaIndustry,
  FaShower,
  FaWater,
  FaSun,
  FaArrowRight,
  FaShieldAlt,
  FaSearch,
} from "react-icons/fa";

const iconMap: Record<string, React.ReactNode> = {
  FaSnowflake: <FaSnowflake />,
  FaFireExtinguisher: <FaFireExtinguisher />,
  FaBolt: <FaBolt />,
  FaMicrochip: <FaMicrochip />,
  FaLightbulb: <FaLightbulb />,
  FaIndustry: <FaIndustry />,
  FaShower: <FaShower />,
  FaWater: <FaWater />,
  FaSun: <FaSun />,
};

function ServicesOverviewContent() {
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get("category");

  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<"all" | "mechanical" | "electrical" | "plumbing">("all");
  const [servicesList, setServicesList] = useState<ServiceItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/services", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (data.services && Array.isArray(data.services)) {
          const coreServices = data.services.filter(
            (s: ServiceItem) => !s.code?.startsWith("ESL-MEP-")
          );
          setServicesList(coreServices.length > 0 ? coreServices : data.services);
        } else {
          setServicesList([]);
        }
      })
      .catch((err) => {
        console.error("Error fetching live services:", err);
        setServicesList([]);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (
      categoryParam === "mechanical" ||
      categoryParam === "electrical" ||
      categoryParam === "plumbing"
    ) {
      setActiveCategory(categoryParam);
    }
  }, [categoryParam]);

  const filteredServices = servicesList.filter((s: ServiceItem) => {
    const matchesCategory = activeCategory === "all" || s.category === activeCategory;
    const matchesSearch =
      s.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.shortDescription.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const totalCount = servicesList.length;
  const mechanicalCount = servicesList.filter((s) => s.category === "mechanical").length;
  const electricalCount = servicesList.filter((s) => s.category === "electrical").length;
  const plumbingCount = servicesList.filter((s) => s.category === "plumbing").length;

  return (
    <main className="min-h-screen bg-slate-50">
      {/* Banner */}
      <section className="bg-brand-950 text-white py-20 relative overflow-hidden">
        <div className="absolute inset-0 z-0 opacity-20">
          <Image
            src="https://images.unsplash.com/photo-1581092160607-ee22621dd758?q=80&w=1600&auto=format&fit=crop"
            alt="Engineering Services"
            fill
            className="object-cover"
          />
        </div>
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center flex flex-col items-center gap-4">
          <div className="flex items-center gap-2 text-xs text-amber-400 font-semibold bg-brand-900/80 px-3 py-1 rounded-md border border-brand-800">
            <FaShieldAlt className="text-accent text-xs" />
            <span>Signature &quot;3-6-9 Law&quot; Framework Services</span>
          </div>

          <h1 className="font-heading text-4xl sm:text-5xl font-extrabold tracking-tight text-white">
            Our {totalCount} Flagship <span className="text-gradient">MEP Services</span>
          </h1>

          <p className="text-slate-300 text-base sm:text-lg max-w-2xl leading-relaxed">
            Mechanical, Electrical & Plumbing solutions compliant with BNBC, ASHRAE, NFPA, IEC, IEEE, and IPC standards across Residential, Commercial & Industrial sectors.
          </p>

          {/* Search Bar */}
          <div className="w-full max-w-md mt-4 relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by keyword or code (HVAC, FDPS, PDCP)..."
              className="w-full bg-brand-900/90 border border-slate-700/80 rounded-xl px-4 py-3 pl-11 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-accent transition-colors"
            />
            <FaSearch className="absolute left-4 top-3.5 text-slate-400 text-sm" />
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Category Filter Tabs */}
        <div className="flex justify-center mb-12">
          <div className="inline-flex flex-wrap p-1.5 bg-white rounded-2xl border border-slate-200 shadow-sm gap-2">
            {[
              { id: "all", label: `All Services (${totalCount})` },
              { id: "mechanical", label: `⚙️ Mechanical (${mechanicalCount})` },
              { id: "electrical", label: `⚡ Electrical (${electricalCount})` },
              { id: "plumbing", label: `🚰 Plumbing (${plumbingCount})` },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveCategory(tab.id as any)}
                className={`px-5 py-2.5 rounded-xl text-xs font-extrabold uppercase tracking-wider transition-all duration-200 ${
                  activeCategory === tab.id
                    ? "bg-brand-900 text-white shadow-md"
                    : "text-slate-600 hover:text-brand-950 hover:bg-slate-100"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Services Grid */}
        {loading ? (
          <div className="py-20 text-center text-slate-400 font-medium text-sm">
            Loading engineering services...
          </div>
        ) : filteredServices.length === 0 ? (
          <div className="py-20 px-8 text-center rounded-3xl bg-white border border-dashed border-slate-300 shadow-sm max-w-2xl mx-auto flex flex-col items-center">
            <div className="w-16 h-16 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600 text-2xl mb-4">
              <FaIndustry />
            </div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-amber-50 text-amber-800 border border-amber-200 mb-3">
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
              <span>Service Not Available</span>
            </div>
            <h3 className="font-heading text-2xl font-extrabold text-brand-950 mb-2">
              No Services Available {activeCategory !== "all" ? `in ${activeCategory.toUpperCase()}` : ""}
            </h3>
            <p className="text-slate-500 text-sm leading-relaxed max-w-md mb-6">
              {searchQuery
                ? `No engineering services matched your query "${searchQuery}". Please try another search term or reset filters.`
                : activeCategory !== "all"
                ? `Currently, there are no engineering services published under the ${activeCategory} category. Please check back soon or consult our engineering team.`
                : "No engineering services are currently published in this section."}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              {(activeCategory !== "all" || searchQuery) && (
                <button
                  onClick={() => {
                    setActiveCategory("all");
                    setSearchQuery("");
                  }}
                  className="px-5 py-2.5 rounded-xl bg-brand-900 hover:bg-brand-950 text-white font-bold text-xs shadow transition-colors"
                >
                  View All Services
                </button>
              )}
              <Link
                href="/contact"
                className="px-5 py-2.5 rounded-xl bg-accent hover:bg-amber-400 text-brand-950 font-bold text-xs shadow transition-colors"
              >
                Request Custom Consultation
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredServices.map((service: ServiceItem, idx: number) => (
            <motion.div
              key={service.id}
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: idx * 0.08 }}
              className="group relative bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl border border-slate-200/80 hover:border-brand-800/40 transition-all duration-300 flex flex-col justify-between"
            >
              {/* Image Header */}
              <div className="relative h-48 w-full overflow-hidden shrink-0 bg-slate-100">
                <Image
                  src={service.bannerImage || "/images/company-info.png"}
                  alt={service.title}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                  sizes="(max-width: 768px) 100vw, 33vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-brand-950/90 via-transparent to-transparent" />

                <div className="absolute top-4 left-4 flex items-center gap-2">
                  <span className="bg-brand-900/90 backdrop-blur-md px-3 py-1 rounded-md text-xs font-mono font-bold text-accent border border-accent/30">
                    {service.code}
                  </span>
                  <span className="bg-slate-900/80 text-white text-[10px] font-bold uppercase px-2 py-0.5 rounded">
                    {service.category}
                  </span>
                </div>
              </div>

              {/* Card Body */}
              <div className="p-6 flex flex-col gap-3 flex-grow justify-between">
                <div>
                  <div className="flex items-center gap-2 text-accent text-lg mb-2">
                    {iconMap[service.icon] || <FaIndustry />}
                  </div>

                  <h3 className="font-heading text-xl font-bold text-brand-950 group-hover:text-brand-800 transition-colors mb-2">
                    {service.title}
                  </h3>

                  <p className="text-slate-600 text-xs leading-relaxed line-clamp-3 mb-4">
                    {service.shortDescription}
                  </p>

                  <div className="flex flex-wrap gap-1 mb-2">
                    {service.compliance?.map((c) => (
                      <span key={c} className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-semibold border border-slate-200">
                        {c}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-brand-800 group-hover:text-accent transition-colors">
                  <span>Explore Service & 3 Sectors</span>
                  <FaArrowRight className="text-xs group-hover:translate-x-1 transition-transform" />
                </div>
              </div>

              <Link href={`/services/${service.category}/${service.slug}`} className="absolute inset-0 z-10" aria-label={service.title} />
            </motion.div>
          ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default function ServicesOverviewPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-50 py-20 text-center text-slate-500 font-medium">Loading Services...</div>}>
      <ServicesOverviewContent />
    </Suspense>
  );
}
