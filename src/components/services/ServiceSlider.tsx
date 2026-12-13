"use client";

import React, { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ServiceItem } from "@/lib/mockData";
import { CoreSlideItem, getDefaultCoreSlides } from "@/lib/coreSlides";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";

interface ServiceSliderProps {
  service: ServiceItem;
}

export default function ServiceSlider({ service }: ServiceSliderProps) {
  const serviceKey = (service.slug || service.code || "")
    .toLowerCase()
    .replace("-systems", "");

  // Build slides: use custom gallery if provided in DB, otherwise use shared default curated slides
  const slides: CoreSlideItem[] = React.useMemo(() => {
    // If service has explicit gallery images
    if ((service as any).gallery && Array.isArray((service as any).gallery) && (service as any).gallery.length > 0) {
      return (service as any).gallery.map((g: any, i: number) => ({
        title: g.title || `${service.title} Installation #${i + 1}`,
        subtitle: g.subtitle || g.description || service.shortDescription || "",
        badge: g.badge || `${service.code} Engineering`,
        image: g.image || g.url || service.bannerImage,
      }));
    }

    return getDefaultCoreSlides(service);
  }, [service, serviceKey]);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const nextSlide = useCallback(() => {
    setCurrentIdx((prev) => (prev + 1) % slides.length);
  }, [slides.length]);

  const prevSlide = useCallback(() => {
    setCurrentIdx((prev) => (prev === 0 ? slides.length - 1 : prev - 1));
  }, [slides.length]);

  // Autoplay timer
  useEffect(() => {
    if (isPaused || slides.length <= 1) return;
    const timer = setInterval(() => {
      nextSlide();
    }, 4500);
    return () => clearInterval(timer);
  }, [isPaused, nextSlide, slides.length]);

  const activeSlide = slides[currentIdx] || slides[0];

  return (
    <section className="relative bg-brand-950 text-white pt-6 pb-12 sm:pb-16">
      <div className="max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-10 2xl:px-12 space-y-5">
        {/* Top Bar: Breadcrumb & Slider Counter */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          {/* Breadcrumb Navigation */}
          <nav className="flex items-center gap-2 text-xs font-semibold text-slate-300 flex-wrap">
            <Link href="/" className="hover:text-accent transition-colors">
              Home
            </Link>
            <FaChevronRight className="text-[10px] text-slate-500" />
            <span className="text-slate-300">Services</span>
            {service.category && (
              <>
                <FaChevronRight className="text-[10px] text-slate-500" />
                <span className="capitalize text-slate-300">{service.category}</span>
              </>
            )}
            <FaChevronRight className="text-[10px] text-slate-500" />
            <span className="text-accent font-bold">{service.code || service.title}</span>
          </nav>

          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-bold font-mono text-slate-200">
              0{currentIdx + 1} / 0{slides.length}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={prevSlide}
                className="w-8 h-8 rounded-lg bg-white/10 hover:bg-accent hover:text-brand-950 border border-white/15 text-white flex items-center justify-center transition-colors active:scale-95"
                title="Previous Slide"
              >
                <FaChevronLeft className="text-[10px]" />
              </button>
              <button
                type="button"
                onClick={nextSlide}
                className="w-8 h-8 rounded-lg bg-white/10 hover:bg-accent hover:text-brand-950 border border-white/15 text-white flex items-center justify-center transition-colors active:scale-95"
                title="Next Slide"
              >
                <FaChevronRight className="text-[10px]" />
              </button>
            </div>
          </div>
        </div>

        {/* Main Slider Canvas fully inside the Blue Hero Background */}
        <div
          className="relative h-[380px] sm:h-[480px] md:h-[540px] lg:h-[580px] w-full rounded-3xl overflow-hidden shadow-2xl border border-white/15 bg-slate-950 group"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          {/* Active Image with Fade & Scale Animation */}
          <AnimatePresence mode="wait">
            <motion.div
              key={currentIdx}
              initial={{ opacity: 0, scale: 1.03 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="relative w-full h-full"
            >
              <Image
                src={activeSlide.image}
                alt={activeSlide.title}
                fill
                priority
                className="object-cover"
                sizes="(max-width: 1280px) 100vw, 1280px"
              />
            </motion.div>
          </AnimatePresence>

          {/* Subtle Bottom Vignette for Pagination Dots */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent pointer-events-none" />

          {/* Left / Right Floating Circular Navigation Arrows */}
          {slides.length > 1 && (
            <>
              <button
                type="button"
                onClick={prevSlide}
                className="absolute left-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-brand-950/70 hover:bg-accent text-white hover:text-brand-950 backdrop-blur-md border border-white/20 transition-all flex items-center justify-center shadow-lg active:scale-95 z-20 opacity-80 group-hover:opacity-100"
                aria-label="Previous Slide"
              >
                <FaChevronLeft className="text-sm" />
              </button>
              <button
                type="button"
                onClick={nextSlide}
                className="absolute right-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-brand-950/70 hover:bg-accent text-white hover:text-brand-950 backdrop-blur-md border border-white/20 transition-all flex items-center justify-center shadow-lg active:scale-95 z-20 opacity-80 group-hover:opacity-100"
                aria-label="Next Slide"
              >
                <FaChevronRight className="text-sm" />
              </button>
            </>
          )}

          {/* Pagination Dots & Navigation Indicators */}
          {slides.length > 1 && (
            <div className="absolute bottom-6 right-4 sm:right-8 z-20 flex items-center gap-2 bg-brand-950/80 backdrop-blur-md px-4 py-2.5 rounded-xl border border-white/15">
              {slides.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setCurrentIdx(idx)}
                  className={`transition-all rounded-full ${
                    currentIdx === idx
                      ? "w-8 h-2.5 bg-accent shadow-sm"
                      : "w-2.5 h-2.5 bg-white/40 hover:bg-white/70"
                  }`}
                  title={`Slide ${idx + 1}`}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

