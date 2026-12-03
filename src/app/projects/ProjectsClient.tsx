"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaMapMarkerAlt,
  FaCalendarAlt,
  FaUser,
  FaCheckCircle,
  FaFolderOpen,
  FaBuilding,
  FaArrowRight,
  FaShieldAlt,
  FaUniversity,
  FaGraduationCap,
  FaShoppingBag,
  FaPlane,
  FaBriefcase,
  FaCapsules,
  FaDna,
  FaHeartbeat,
  FaNetworkWired,
  FaSearch,
  FaTimes,
  FaPaperPlane,
  FaImages,
  FaChevronLeft,
  FaChevronRight,
} from "react-icons/fa";
import Image from "next/image";
import Link from "next/link";
import { projectsData, ProjectItem } from "@/lib/mockData";

const clientReferences = [
  {
    name: "Projukti International",
    type: "Technology & Power Integration",
    monogram: "PI",
    icon: FaNetworkWired,
    bgColor: "bg-blue-50 text-blue-600 border-blue-100",
    logo: "/images/clients/projukti-international.jpeg",
  },
  {
    name: "Padma Bank Limited",
    type: "Banking & Infrastructure",
    monogram: "PBL",
    icon: FaUniversity,
    bgColor: "bg-emerald-50 text-emerald-600 border-emerald-100",
    logo: "/images/clients/padma-bank.webp",
  },
  {
    name: "IFIC Bank Limited",
    type: "Banking & Corporate Offices",
    monogram: "IFIC",
    icon: FaUniversity,
    bgColor: "bg-cyan-50 text-cyan-600 border-cyan-100",
    logo: "/images/clients/ific-bank.jpg",
  },
  {
    name: "Bank Asia Limited",
    type: "Banking & Corporate Offices",
    monogram: "BAL",
    icon: FaUniversity,
    bgColor: "bg-indigo-50 text-indigo-600 border-indigo-100",
    logo: "/images/clients/bank-asia.jpg",
  },
  {
    name: "Aarong (BRAC Enterprise)",
    type: "Retail & Commercial MEP",
    monogram: "AAR",
    icon: FaShoppingBag,
    bgColor: "bg-amber-50 text-amber-700 border-amber-100",
    logo: "/images/clients/aarong.jpg",
  },
  {
    name: "Sky Air",
    type: "Aviation & Logistics Setup",
    monogram: "SA",
    icon: FaPlane,
    bgColor: "bg-sky-50 text-sky-600 border-sky-100",
    logo: "/images/clients/sky-air.jpg",
  },
  {
    name: "Sonargaon University",
    type: "Educational Facility HVAC",
    monogram: "SU",
    icon: FaGraduationCap,
    bgColor: "bg-violet-50 text-violet-600 border-violet-100",
    logo: "/images/clients/sonargaon-university.png",
  },
  {
    name: "Dhaka College",
    type: "Public Institution Lighting",
    monogram: "DC",
    icon: FaGraduationCap,
    bgColor: "bg-rose-50 text-rose-600 border-rose-100",
    logo: "/images/clients/dhaka-college.webp",
  },
  {
    name: "MIST (Military Institute of Science and Technology)",
    type: "Institutional MEP Research",
    monogram: "MIST",
    icon: FaShieldAlt,
    bgColor: "bg-lime-50 text-lime-700 border-lime-200",
    logo: "/images/clients/mist.jpg",
  },
  {
    name: "Mansons Pharma",
    type: "Pharmaceutical Cleanroom HVAC",
    monogram: "MP",
    icon: FaCapsules,
    bgColor: "bg-teal-50 text-teal-600 border-teal-100",
    logo: "/images/clients/mansons-pharma.png",
  },
  {
    name: "Biotech Associates",
    type: "Healthcare Equipment Utilities",
    monogram: "BA",
    icon: FaDna,
    bgColor: "bg-purple-50 text-purple-600 border-purple-100",
    logo: "/images/clients/biotech-associates.jpg",
  },
  {
    name: "Global Health BD",
    type: "Medical Facility Automation",
    monogram: "GH",
    icon: FaHeartbeat,
    bgColor: "bg-red-50 text-red-600 border-red-100",
    logo: "/images/clients/global-health.png",
  },
];

export default function ProjectsClient({
  initialProjects = projectsData,
  initialClients = [],
}: {
  initialProjects?: ProjectItem[];
  initialClients?: any[];
}) {
  const [projectsList, setProjectsList] = useState<ProjectItem[]>(initialProjects);
  const [clientsList, setClientsList] = useState<any[]>(
    initialClients && initialClients.length > 0 ? initialClients : clientReferences
  );
  const [activeIdx, setActiveIdx] = useState<number>(0);
  const [selectedCategory, setSelectedCategory] = useState<string>("All Sectors");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [galleryModalProject, setGalleryModalProject] = useState<ProjectItem | null>(null);
  const [modalPhotoIdx, setModalPhotoIdx] = useState<number>(0);
  const [selectedProjectForModal, setSelectedProjectForModal] = useState<ProjectItem | null>(null);

  useEffect(() => {
    if (initialProjects && initialProjects.length > 0) {
      setProjectsList(initialProjects);
    }
  }, [initialProjects]);

  useEffect(() => {
    if (initialClients && initialClients.length > 0) {
      setClientsList(initialClients);
    }
  }, [initialClients]);

  const categories = [
    "All Sectors",
    "Mechanical",
    "Electrical",
    "Plumbing",
  ];

  // Extract Highlighted / Featured Showcase Project
  const highlightedProject =
    projectsList.find((p) => p.isFeatured) ||
    projectsList.find((p) => p.slug === "dhaka-metro-rail-mep") ||
    projectsData[0];

  // Automatic slideshow timer (3.5 seconds) if project has gallery
  useEffect(() => {
    setActiveIdx(0);
    if (!highlightedProject?.gallery || highlightedProject.gallery.length === 0) return;
    const interval = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % (highlightedProject.gallery?.length || 1));
    }, 3500);

    return () => clearInterval(interval);
  }, [highlightedProject]);

  const activeShowcaseImage =
    highlightedProject?.gallery?.[activeIdx]?.image ||
    highlightedProject?.image ||
    "/images/projects/metro-rail/IBAESL.png";

  const filteredProjects = projectsList.filter((project) => {
    const matchesCategory =
      selectedCategory === "All Sectors" ||
      project.category?.toLowerCase() === selectedCategory.toLowerCase();
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      project.title.toLowerCase().includes(q) ||
      project.client.toLowerCase().includes(q) ||
      project.location.toLowerCase().includes(q) ||
      project.category.toLowerCase().includes(q);

    return matchesCategory && matchesSearch;
  });

  return (
    <main className="min-h-screen bg-slate-50 text-slate-800 pb-24">
      {/* 1. Page Hero Banner */}
      <section className="relative bg-brand-950 text-white py-20 overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-25"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1541888946425-d0fbb186a5b3?q=80&w=1920&auto=format&fit=crop')",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-50 via-brand-950/80 to-brand-950 pointer-events-none" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center flex flex-col items-center gap-4">
          <div className="inline-flex items-center gap-2 bg-accent/15 border border-accent/30 px-3 py-1.5 rounded-full text-xs font-bold text-accent uppercase tracking-widest">
            <FaFolderOpen />
            <span>Projects & References</span>
          </div>
          <h1 className="font-heading text-4xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
            Our Landmark <span className="text-gradient-accent">Case Studies</span>
          </h1>
          <p className="text-slate-300 text-base sm:text-lg max-w-2xl">
            Explore our engineering milestones across industrial, commercial, and national infrastructure projects in Bangladesh.
          </p>
        </div>
      </section>

      {/* 2. Main Featured Showcase Case Study */}
      {highlightedProject && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="bg-white rounded-3xl overflow-hidden border border-slate-200 shadow-xl grid grid-cols-1 lg:grid-cols-12 gap-0"
          >
            {/* Project Image & Gallery Switcher */}
            <div className="lg:col-span-6 min-h-[340px] lg:min-h-[500px] flex flex-col justify-between p-6 relative overflow-hidden bg-slate-900">
              {/* Animated Background preview image */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeShowcaseImage}
                  initial={{ opacity: 0, scale: 1.05 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.6 }}
                  className="absolute inset-0 bg-cover bg-center"
                  style={{
                    backgroundImage: `url('${activeShowcaseImage}')`,
                  }}
                />
              </AnimatePresence>
              <div className="absolute inset-0 bg-gradient-to-t from-brand-950/95 via-brand-950/40 to-black/30 pointer-events-none" />

              {/* Top Category Badge */}
              <div className="relative z-10 flex items-center justify-between">
                <span className="text-[10px] font-extrabold uppercase tracking-widest text-brand-950 bg-accent px-3 py-1.5 rounded-md shadow-md flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-950 animate-ping" />
                  Landmark Showcase Project
                </span>
              </div>

              {/* Bottom Info & Thumbnail Gallery Selector */}
              <div className="relative z-10 flex flex-col gap-3">
                <div>
                  <h2 className="font-heading text-2xl sm:text-3xl font-extrabold text-white tracking-tight drop-shadow-md">
                    {highlightedProject.title}
                  </h2>
                  <p className="text-xs text-slate-300 font-medium">{highlightedProject.client}</p>
                </div>

                {/* Interactive Thumbnails if gallery exists */}
                {highlightedProject.gallery && highlightedProject.gallery.length > 0 && (
                  <div className="pt-2 border-t border-white/15">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-accent block mb-2">
                      Auto-Sliding Field Site Photos:
                    </span>
                    <div className="grid grid-cols-6 gap-2">
                      {highlightedProject.gallery.map((item, idx) => (
                        <button
                          key={idx}
                          onClick={() => setActiveIdx(idx)}
                          className={`relative rounded-lg overflow-hidden border-2 h-12 transition-all duration-200 ${
                            activeIdx === idx
                              ? "border-accent scale-105 shadow-lg shadow-accent/30 ring-2 ring-accent/40"
                              : "border-white/30 opacity-70 hover:opacity-100 hover:border-white"
                          }`}
                        >
                          <Image
                            src={item.image}
                            alt={item.title}
                            fill
                            unoptimized
                            className="object-cover"
                          />
                          <span className="absolute bottom-0 inset-x-0 bg-brand-950/80 text-[8px] text-white font-bold text-center py-0.5 uppercase truncate">
                            {item.category || `Photo ${idx + 1}`}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Project Details */}
            <div className="lg:col-span-6 p-8 sm:p-12 flex flex-col justify-between gap-6">
              <div className="flex flex-col gap-4">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">
                    {highlightedProject.category}
                  </span>
                  {highlightedProject.subCategory && (
                    <span className="text-[10px] font-extrabold text-blue-700 bg-blue-50 border border-blue-200/60 px-2 py-0.5 rounded uppercase tracking-wider">
                      {highlightedProject.subCategory}
                    </span>
                  )}
                </div>
                <h3 className="font-heading text-xl sm:text-2xl font-extrabold text-brand-950 leading-snug">
                  {highlightedProject.title}
                </h3>
                <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                  {highlightedProject.description}
                </p>

                {/* Scope checklist */}
                {highlightedProject.scope && highlightedProject.scope.length > 0 && (
                  <div className="mt-2">
                    <h4 className="font-heading font-bold text-xs uppercase tracking-wider text-brand-950 mb-3">
                      Project Scope & Execution:
                    </h4>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs sm:text-sm text-slate-700">
                      {highlightedProject.scope.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <FaCheckCircle className="text-accent text-sm mt-0.5 shrink-0" />
                          <span className="font-medium">{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Meta tags details */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-6 border-t border-slate-100 text-xs text-slate-500 font-semibold">
                <div className="flex items-center gap-2">
                  <FaUser className="text-slate-400 text-sm" />
                  <div className="flex flex-col">
                    <span className="text-[10px] text-slate-400 uppercase">Client</span>
                    <span className="text-slate-800 font-bold truncate max-w-[140px]">
                      {highlightedProject.client}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <FaMapMarkerAlt className="text-slate-400 text-sm" />
                  <div className="flex flex-col">
                    <span className="text-[10px] text-slate-400 uppercase">Location</span>
                    <span className="text-slate-800 font-bold">{highlightedProject.location}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 col-span-2 sm:col-span-1">
                  <FaCalendarAlt className="text-slate-400 text-sm" />
                  <div className="flex flex-col">
                    <span className="text-[10px] text-slate-400 uppercase">Year</span>
                    <span className="text-slate-800 font-bold">{highlightedProject.completionDate}</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 flex flex-wrap items-center gap-3">
                <Link
                  href={`/projects/${highlightedProject.slug}`}
                  className="inline-flex items-center gap-2.5 bg-accent hover:bg-amber-400 text-brand-950 font-extrabold text-xs py-3 px-6 rounded-xl transition-all shadow-lg active:scale-95"
                >
                  <span>View Full Project Details</span>
                  <FaArrowRight className="text-xs" />
                </Link>
                <a
                  href={`/contact?type=quotation&project=${encodeURIComponent(highlightedProject.title)}`}
                  className="inline-flex items-center gap-2 bg-slate-100 hover:bg-white text-brand-950 font-bold text-xs py-3 px-5 rounded-xl border border-slate-200 transition-colors"
                >
                  <FaPaperPlane className="text-[10px]" />
                  <span>Request BOQ</span>
                </a>
              </div>
            </div>
          </motion.div>
        </section>
      )}

      {/* 3. Related Engineering Projects Portfolio Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-20">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="w-8 h-0.5 bg-accent" />
              <span className="text-xs font-extrabold text-brand-800 uppercase tracking-widest">
                Comprehensive Engineering Portfolio
              </span>
            </div>
            <h2 className="font-heading text-3xl sm:text-4xl font-extrabold text-brand-950 tracking-tight leading-tight">
              Related <span className="text-gradient">Engineering Projects</span>
            </h2>
            <p className="text-slate-600 text-sm sm:text-base mt-1.5 max-w-2xl leading-relaxed">
              Explore our turnkey MEP executions across pharmaceutical cleanrooms, high-voltage switchgear substations, NFPA fire safety, and corporate banking data centers.
            </p>
          </div>

          {/* Quick Search Input */}
          <div className="relative w-full md:w-80">
            <input
              type="text"
              placeholder="Search by client, sector, location..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-8 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-brand-800 shadow-sm bg-white"
            />
            <FaSearch className="absolute left-3 top-3.5 text-slate-400 text-xs" />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-3 text-slate-400 hover:text-red-500"
              >
                <FaTimes className="text-xs" />
              </button>
            )}
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 border-b border-slate-200/80 scrollbar-none">
          {categories.map((cat) => {
            const count =
              cat === "All Sectors"
                ? projectsList.length
                : projectsList.filter(
                    (p) => p.category?.toLowerCase() === cat.toLowerCase()
                  ).length;
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 whitespace-nowrap flex items-center gap-2 shrink-0 ${
                  isSelected
                    ? "bg-brand-950 text-white shadow-md shadow-brand-950/20"
                    : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
                }`}
              >
                <span>{cat}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono ${
                    isSelected
                      ? "bg-accent text-brand-950 font-extrabold"
                      : "bg-slate-100 text-slate-500"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Projects Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {filteredProjects.map((project, idx) => (
            <motion.div
              key={project.id}
              id={project.slug}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: idx * 0.06 }}
              className="group bg-white rounded-2xl overflow-hidden border border-slate-200/90 shadow-sm hover:shadow-xl hover:border-brand-800/40 transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                {/* Image Showcase */}
                <Link
                  href={`/projects/${project.slug}`}
                  className="relative block h-52 sm:h-56 w-full overflow-hidden bg-slate-900 shrink-0 cursor-pointer"
                >
                  <Image
                    src={project.image}
                    alt={project.title}
                    fill
                    className="object-cover w-full h-full transition-transform duration-700 group-hover:scale-105"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-brand-950/90 via-brand-950/20 to-transparent" />

                  {/* Category Badge & Featured Tag */}
                  <div className="absolute top-3.5 left-3.5 flex items-center gap-1.5 flex-wrap">
                    <div className="bg-brand-950/90 backdrop-blur-md px-3 py-1 rounded-lg border border-accent/30 text-[11px] font-bold text-accent shadow-sm">
                      {project.category}
                    </div>
                    {project.subCategory && (
                      <div className="bg-blue-600/90 text-white backdrop-blur-md px-2.5 py-1 rounded-lg text-[10px] font-extrabold tracking-wide uppercase shadow-sm border border-blue-400/30">
                        {project.subCategory}
                      </div>
                    )}
                    {project.isFeatured && (
                      <div className="bg-amber-500 text-slate-950 font-extrabold px-2.5 py-1 rounded-lg text-[10px] tracking-wide uppercase shadow-md flex items-center gap-1">
                        <span>⭐</span> Featured Landmark
                      </div>
                    )}
                  </div>

                  {/* Completion Date Tag */}
                  <div className="absolute bottom-3 left-3 text-[11px] font-bold text-white flex items-center gap-1.5 drop-shadow">
                    <FaCalendarAlt className="text-accent text-[10px]" />
                    <span>{project.completionDate}</span>
                  </div>

                  {/* Multi-Photo Gallery Trigger */}
                  {project.gallery && project.gallery.length > 0 && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setGalleryModalProject(project);
                        setModalPhotoIdx(0);
                      }}
                      className="absolute bottom-3 right-3 text-[10px] font-bold bg-brand-950/85 hover:bg-accent hover:text-brand-950 text-white backdrop-blur-md px-2.5 py-1 rounded-lg border border-white/20 flex items-center gap-1.5 shadow transition-all duration-200 active:scale-95 z-10"
                      title="View all project photos"
                    >
                      <FaImages className="text-accent hover:text-brand-950 text-[11px]" />
                      <span>{project.gallery.length} Photos</span>
                    </button>
                  )}
                </Link>

                {/* Body Content */}
                <div className="p-6">
                  {/* Client & Location Row */}
                  <div className="flex items-center justify-between text-xs text-slate-500 pb-3 border-b border-slate-100 gap-2 mb-3">
                    <div className="flex items-center gap-1.5 font-bold text-brand-900 truncate">
                      <FaBuilding className="text-accent text-xs shrink-0" />
                      <span className="truncate">{project.client}</span>
                    </div>
                    <div className="flex items-center gap-1 shrink-0 text-slate-500 font-medium">
                      <FaMapMarkerAlt className="text-slate-400 text-[10px]" />
                      <span>{project.location}</span>
                    </div>
                  </div>

                  {/* Title */}
                  <Link href={`/projects/${project.slug}`}>
                    <h3 className="font-heading text-base sm:text-lg font-bold text-brand-950 hover:text-accent transition-colors leading-snug mb-2 line-clamp-2">
                      {project.title}
                    </h3>
                  </Link>

                  {/* Description */}
                  <p className="text-slate-600 text-xs leading-relaxed mb-4 line-clamp-2">
                    {project.description}
                  </p>

                  {/* Scope Checklist */}
                  <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100 mb-2">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500 block mb-2">
                      Key Deliverables & Scope:
                    </span>
                    <ul className="space-y-1.5 text-xs text-slate-700">
                      {project.scope.slice(0, 3).map((item, sIdx) => (
                        <li key={sIdx} className="flex items-start gap-2 leading-tight">
                          <FaCheckCircle className="text-emerald-600 text-xs mt-0.5 shrink-0" />
                          <span className="font-medium line-clamp-1">{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Bottom Action Bar */}
              {/* Bottom Action Bar */}
              <div className="p-6 pt-0 flex flex-col sm:flex-row items-center gap-2">
                <Link
                  href={`/projects/${project.slug}`}
                  className="w-full sm:flex-1 inline-flex items-center justify-center gap-2 bg-brand-950 hover:bg-accent text-white hover:text-brand-950 font-extrabold text-xs py-3 px-4 rounded-xl transition-all duration-300 shadow-md active:scale-95 group/btn"
                >
                  <span>View Project Details</span>
                  <FaArrowRight className="text-xs group-hover/btn:translate-x-1 transition-transform" />
                </Link>
                <button
                  type="button"
                  onClick={() => setSelectedProjectForModal(project)}
                  title="Quick Preview"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 py-3 px-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-brand-950 text-xs font-semibold border border-slate-200 transition-colors shrink-0"
                >
                  <span>Quick View</span>
                </button>
                <a
                  href={`/contact?type=quotation&project=${encodeURIComponent(project.title)}`}
                  title="Request Similar BOQ"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 py-3 px-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-brand-950 text-xs font-semibold border border-slate-200 transition-colors shrink-0"
                >
                  <FaPaperPlane className="text-[10px] text-emerald-600" />
                  <span className="sm:hidden">Request BOQ</span>
                </a>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Empty State */}
        {filteredProjects.length === 0 && (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center flex flex-col items-center gap-3">
            <FaFolderOpen className="text-4xl text-slate-300" />
            <h4 className="font-heading text-lg font-bold text-slate-800">No matching projects found</h4>
            <p className="text-xs text-slate-500">
              No engineering projects match your search query &quot;{searchQuery}&quot;.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSelectedCategory("All Sectors");
              }}
              className="mt-2 text-xs font-bold text-emerald-700 underline"
            >
              Reset Filters
            </button>
          </div>
        )}
      </section>

      {/* 4. Corporate References (Logos / Badge grid) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-24">
        <div className="bg-white rounded-3xl p-8 sm:p-12 border border-slate-200 shadow-md">
          {/* Header */}
          <div className="text-center max-w-3xl mx-auto mb-12 flex flex-col items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="w-8 h-0.5 bg-accent" />
              <span className="text-xs font-extrabold text-brand-800 uppercase tracking-widest">
                Client References
              </span>
              <span className="w-8 h-0.5 bg-accent" />
            </div>
            <h3 className="font-heading text-2xl sm:text-3xl font-extrabold text-brand-950 tracking-tight leading-tight">
              Corporate Experience & References
            </h3>
            <p className="text-slate-500 text-xs sm:text-sm">
              Elite Standard Limited is trusted by leading commercial banks, public institutions, and retail brands.
            </p>
          </div>

          {/* Grid list of corporate references */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {clientsList.map((client: any, idx: number) => {
              const ClientIcon = client.icon || FaBuilding;
              return (
                <motion.div
                  key={client.id || idx}
                  whileHover={{ y: -5 }}
                  transition={{ duration: 0.2 }}
                  className="bg-slate-50/50 p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col items-center gap-4 text-center hover:border-brand-900/30 hover:bg-white hover:shadow-md group transition-all"
                >
                  {/* Styled Corporate Logo Badge */}
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl p-2 bg-white border border-slate-200 shadow-sm flex items-center justify-center relative transition-transform group-hover:scale-105 group-hover:border-brand-800/40 group-hover:shadow-md overflow-hidden">
                    {client.logo ? (
                      <Image
                        src={client.logo}
                        alt={client.name}
                        width={72}
                        height={72}
                        className="max-h-full max-w-full object-contain"
                      />
                    ) : (
                      <div className={`w-full h-full rounded-xl flex flex-col items-center justify-center relative ${client.bgColor || "bg-blue-50 text-blue-600 border-blue-100"}`}>
                        <ClientIcon className="text-xl opacity-85" />
                        <span className="text-[9px] font-extrabold uppercase tracking-tighter absolute -bottom-1 px-1.5 py-0.5 rounded bg-brand-950 text-white leading-none scale-90 border border-brand-800 shadow-sm">
                          {client.monogram || client.name?.slice(0, 3).toUpperCase()}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col gap-1.5 mt-1">
                    <h4 className="font-bold text-xs sm:text-sm text-brand-950 group-hover:text-accent transition-colors leading-snug">
                      {client.name}
                    </h4>
                    <span className="text-[9px] sm:text-[10px] text-slate-500 font-semibold tracking-wide uppercase leading-tight">
                      {client.type}
                    </span>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Footer Callout */}
          <div className="mt-10 border-t border-slate-100 pt-8 flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3 text-brand-900">
              <FaShieldAlt className="text-2xl text-accent shrink-0" />
              <div className="flex flex-col">
                <span className="font-bold text-sm text-brand-950">Strict Quality Inspections</span>
                <span className="text-[11px] text-slate-500">
                  All references are fully backed by project performance logs and technical audit BOQs.
                </span>
              </div>
            </div>
            <a
              href="/contact?type=consultation"
              className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-accent bg-brand-950 hover:bg-brand-900 text-white px-5 py-3 rounded-lg shadow transition-colors shrink-0"
            >
              <span>Consult Our Project Engineers</span>
              <FaArrowRight className="text-[10px]" />
            </a>
          </div>
        </div>
      </section>

      {/* 5. Interactive Full-Screen / Lightbox Project Photo Gallery Modal */}
      <AnimatePresence>
        {galleryModalProject && galleryModalProject.gallery && galleryModalProject.gallery.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-3 sm:p-6"
            onClick={() => setGalleryModalProject(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="relative max-w-5xl w-full bg-slate-950 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[92vh]"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="flex items-center justify-between p-4 sm:p-5 border-b border-slate-800/80 bg-slate-900/60">
                <div className="space-y-0.5 pr-4">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-indigo-600/30 text-indigo-300 border border-indigo-500/40">
                      {galleryModalProject.category}
                    </span>
                    {galleryModalProject.subCategory && (
                      <span className="px-2 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-wider bg-blue-600 text-white">
                        {galleryModalProject.subCategory}
                      </span>
                    )}
                    <span className="text-xs text-slate-400 font-mono">
                      Photo {modalPhotoIdx + 1} of {galleryModalProject.gallery.length}
                    </span>
                  </div>
                  <h3 className="font-heading text-sm sm:text-base font-bold text-white truncate max-w-lg">
                    {galleryModalProject.title}
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() => setGalleryModalProject(null)}
                  className="p-2.5 rounded-full bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
                >
                  <FaTimes className="text-sm" />
                </button>
              </div>

              {/* Main Photo Display */}
              <div className="relative flex-1 min-h-[300px] sm:min-h-[460px] bg-slate-950 flex items-center justify-center overflow-hidden">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={modalPhotoIdx}
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="relative w-full h-full min-h-[300px] sm:min-h-[460px]"
                  >
                    <Image
                      src={galleryModalProject.gallery[modalPhotoIdx]?.image || galleryModalProject.image}
                      alt={galleryModalProject.gallery[modalPhotoIdx]?.title || "Project Photo"}
                      fill
                      className="object-contain p-2 sm:p-4"
                      priority
                    />
                  </motion.div>
                </AnimatePresence>

                {/* Left/Right Navigation Arrows */}
                {galleryModalProject.gallery.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setModalPhotoIdx((prev) =>
                          prev === 0 ? galleryModalProject.gallery!.length - 1 : prev - 1
                        )
                      }
                      className="absolute left-3 top-1/2 -translate-y-1/2 p-3 rounded-full bg-slate-900/80 hover:bg-indigo-600 text-white backdrop-blur-sm border border-slate-700/60 shadow-lg transition-all"
                    >
                      <FaChevronLeft className="text-sm" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setModalPhotoIdx((prev) =>
                          (prev + 1) % galleryModalProject.gallery!.length
                        )
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-3 rounded-full bg-slate-900/80 hover:bg-indigo-600 text-white backdrop-blur-sm border border-slate-700/60 shadow-lg transition-all"
                    >
                      <FaChevronRight className="text-sm" />
                    </button>
                  </>
                )}
              </div>

              {/* Modal Footer: Caption & Thumbnails Strip */}
              <div className="p-4 bg-slate-900/80 border-t border-slate-800 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-200">
                    {galleryModalProject.gallery[modalPhotoIdx]?.title ||
                      `Field Installation Photo #${modalPhotoIdx + 1}`}
                  </span>
                  <span className="text-slate-400 text-[11px]">
                    {galleryModalProject.client} • {galleryModalProject.location}
                  </span>
                </div>

                {/* Thumbnails Strip */}
                {galleryModalProject.gallery.length > 1 && (
                  <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin">
                    {galleryModalProject.gallery.map((g, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setModalPhotoIdx(idx)}
                        className={`relative w-16 h-12 rounded-lg overflow-hidden shrink-0 border-2 transition-all ${
                          modalPhotoIdx === idx
                            ? "border-indigo-400 scale-105 shadow-md shadow-indigo-500/20"
                            : "border-slate-700/60 opacity-60 hover:opacity-100 hover:border-slate-500"
                        }`}
                      >
                        <Image
                          src={g.image}
                          alt={g.title || "Thumb"}
                          fill
                          className="object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 6. Quick Project Details Overview Modal */}
      <AnimatePresence>
        {selectedProjectForModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedProjectForModal(null)}
              className="fixed inset-0 bg-brand-950/70 backdrop-blur-sm"
            />

            {/* Modal Dialog */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ duration: 0.2 }}
              className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden z-10 max-h-[90vh] flex flex-col"
            >
              {/* Close Button */}
              <button
                type="button"
                onClick={() => setSelectedProjectForModal(null)}
                className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-slate-700 hover:text-brand-950 flex items-center justify-center shadow-md transition-colors"
              >
                <FaTimes className="text-sm" />
              </button>

              {/* Modal Header Image */}
              <div className="relative h-64 sm:h-80 w-full overflow-hidden bg-slate-900 shrink-0">
                <Image
                  src={selectedProjectForModal.image}
                  alt={selectedProjectForModal.title}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 800px"
                  priority
                />
                <div className="absolute inset-0 bg-gradient-to-t from-brand-950 via-brand-950/40 to-transparent" />
                <div className="absolute bottom-5 left-6 right-6">
                  <div className="inline-block bg-accent text-brand-950 text-xs font-extrabold uppercase px-3 py-1 rounded-md mb-2">
                    {selectedProjectForModal.category}
                  </div>
                  <h3 className="font-heading text-xl sm:text-2xl lg:text-3xl font-extrabold text-white leading-tight">
                    {selectedProjectForModal.title}
                  </h3>
                </div>
              </div>

              {/* Modal Scrollable Body */}
              <div className="p-6 sm:p-8 overflow-y-auto flex flex-col gap-6">
                {/* Meta details bar */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-200/80 text-xs text-slate-600">
                  <div className="flex items-center gap-2">
                    <FaBuilding className="text-accent text-sm shrink-0" />
                    <div>
                      <span className="block text-[10px] uppercase font-bold text-slate-400">Client</span>
                      <strong className="text-slate-800 font-semibold">{selectedProjectForModal.client}</strong>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <FaMapMarkerAlt className="text-accent text-sm shrink-0" />
                    <div>
                      <span className="block text-[10px] uppercase font-bold text-slate-400">Location</span>
                      <strong className="text-slate-800 font-semibold">{selectedProjectForModal.location}</strong>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <FaCalendarAlt className="text-accent text-sm shrink-0" />
                    <div>
                      <span className="block text-[10px] uppercase font-bold text-slate-400">Completed</span>
                      <strong className="text-slate-800 font-semibold">{selectedProjectForModal.completionDate}</strong>
                    </div>
                  </div>
                </div>

                {/* Description */}
                <div>
                  <h4 className="font-heading font-extrabold text-brand-950 text-sm uppercase tracking-wider mb-2">
                    Project Overview
                  </h4>
                  <p className="text-slate-600 text-sm leading-relaxed whitespace-pre-line">
                    {selectedProjectForModal.description}
                  </p>
                </div>

                {/* Scope of Work */}
                {selectedProjectForModal.scope && selectedProjectForModal.scope.length > 0 && (
                  <div>
                    <h4 className="font-heading font-extrabold text-brand-950 text-sm uppercase tracking-wider mb-3">
                      Key Deliverables & Execution Scope
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {selectedProjectForModal.scope.map((item, idx) => (
                        <div
                          key={idx}
                          className="flex items-start gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200/60 text-xs text-slate-700"
                        >
                          <FaCheckCircle className="text-emerald-500 text-xs shrink-0 mt-0.5" />
                          <span className="font-medium leading-relaxed">{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Optional Gallery inside Modal */}
                {selectedProjectForModal.gallery && selectedProjectForModal.gallery.length > 0 && (
                  <div>
                    <h4 className="font-heading font-extrabold text-brand-950 text-sm uppercase tracking-wider mb-3">
                      Site & Installation Gallery
                    </h4>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      {selectedProjectForModal.gallery.map((imgItem, idx) => (
                        <div key={idx} className="relative h-28 rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                          <Image
                            src={imgItem.image}
                            alt={imgItem.title || `Gallery image ${idx + 1}`}
                            fill
                            className="object-cover hover:scale-105 transition-transform"
                            sizes="200px"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Modal Footer CTA */}
              <div className="p-5 sm:p-6 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
                <span className="text-xs text-slate-500 text-center sm:text-left">
                  Need an engineered MEP solution similar to this project?
                </span>
                <div className="flex items-center gap-2 w-full sm:w-auto flex-wrap">
                  <button
                    type="button"
                    onClick={() => setSelectedProjectForModal(null)}
                    className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold transition-colors"
                  >
                    Close
                  </button>
                  <Link
                    href={`/projects/${selectedProjectForModal.slug}`}
                    className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-brand-950 hover:text-white text-brand-950 text-xs font-bold transition-colors inline-flex items-center gap-1.5 border border-slate-200"
                  >
                    <span>Full Page View</span>
                    <FaArrowRight className="text-[10px]" />
                  </Link>
                  <a
                    href={`/contact?type=quotation&project=${encodeURIComponent(selectedProjectForModal.title)}`}
                    className="px-5 py-2.5 rounded-xl bg-brand-950 hover:bg-brand-900 text-white font-bold text-xs shadow-md transition-colors text-center inline-flex items-center justify-center gap-2"
                  >
                    <span>Request BOQ Quotation</span>
                    <FaPaperPlane className="text-[10px] text-accent" />
                  </a>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </main>
  );
}
