"use client";

import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";
import {
  FaTimes,
  FaUpload,
  FaTrashAlt,
  FaSave,
  FaCogs,
  FaCheckCircle,
  FaQuestionCircle,
  FaBuilding,
  FaExclamationTriangle,
  FaImages,
  FaPlus,
  FaArrowUp,
  FaArrowDown,
  FaHandshake,
} from "react-icons/fa";
import BrandLogosEditor, { prefetchBrandPartners } from "@/components/admin/BrandLogosEditor";
import { KeyActionItem } from "@/lib/mockData";

export interface NestedSubServiceDraft {
  id: string;
  slug: string;
  title: string;
  subtitle?: string;
  shortDesc: string;
  fullDesc: string;
  features: string[];
  image: string;
  sliderImages?: string[];
  keyActionsSubtitle?: string;
  keyActions?: KeyActionItem[];
  problems?: string[];
  solutions?: string[];
  faqs?: Array<{ question: string; answer: string }>;
  compliance?: string[];
  brandPartnerIds?: string[];
  sectors?: any;
}

export interface SectorDetailDraft {
  title: string;
  overview: string;
  features: string[];
}

export interface CoreGallerySlide {
  image: string;
  badge: string;
  title: string;
  subtitle: string;
}

export interface CoreServiceModalData {
  id?: string;
  isDbBacked?: boolean;
  category: "mechanical" | "electrical" | "plumbing";
  code: string;
  slug: string;
  title: string;
  subtitle: string;
  shortDescription: string;
  fullDescription: string;
  icon: string;
  bannerImage: string;
  gallery?: CoreGallerySlide[];
  brandPartnerIds?: string[];
  compliance: string[];
  problems: string[];
  solutions: string[];
  scopeOfWork: string[];
  subServices: NestedSubServiceDraft[];
  faqs: Array<{ question: string; answer: string }>;
  sectors?: {
    residential: SectorDetailDraft;
    commercial: SectorDetailDraft;
    industrial: SectorDetailDraft;
    gallery?: CoreGallerySlide[];
    brandPartnerIds?: string[];
  };
}

interface CoreServiceModalProps {
  initialData?: CoreServiceModalData | null;
  defaultCategory?: "mechanical" | "electrical" | "plumbing";
  onClose: () => void;
  onSuccess: (savedService: any, mode: "create" | "update") => void;
}

const ICON_OPTIONS = [
  { value: "FaSnowflake", label: "Cooling / HVAC (Snowflake)" },
  { value: "FaFireExtinguisher", label: "Fire Safety (Extinguisher)" },
  { value: "FaIndustry", label: "Gas / Industrial (Industry)" },
  { value: "FaBolt", label: "Electrical Power (Bolt)" },
  { value: "FaMicrochip", label: "Switchgear / PLC (Microchip)" },
  { value: "FaLightbulb", label: "Lighting Systems (Lightbulb)" },
  { value: "FaShower", label: "Water Supply (Shower)" },
  { value: "FaWater", label: "Water Treatment (Water)" },
  { value: "FaSun", label: "Solar / Renewable (Sun)" },
];

const emptySector = (sectorName: string, code: string): SectorDetailDraft => ({
  title: `${sectorName} Sectors - ${code || "MEP"}`,
  overview: "",
  features: [],
});

export default function CoreServiceModal({
  initialData,
  defaultCategory = "electrical",
  onClose,
  onSuccess,
}: CoreServiceModalProps) {
  const isEditing = Boolean(initialData?.id && initialData?.isDbBacked);
  const [activeTab, setActiveTab] = useState<"basic" | "slider" | "engineering" | "faqs_sectors" | "brands">("basic");

  useEffect(() => {
    prefetchBrandPartners();
  }, []);
  const [saving, setSaving] = useState(false);
  const [uploadingBanner, setUploadingBanner] = useState(false);
  const [uploadingSlideIdx, setUploadingSlideIdx] = useState<number | "bulk" | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const bannerInputRef = useRef<HTMLInputElement>(null);
  const bulkSlideInputRef = useRef<HTMLInputElement>(null);

  const initialCode = initialData?.code || "";

  const [category, setCategory] = useState<"mechanical" | "electrical" | "plumbing">(
    initialData?.category || defaultCategory
  );
  const [title, setTitle] = useState(initialData?.title || "");
  const [code, setCode] = useState(initialData?.code || "");
  const [slug, setSlug] = useState(initialData?.slug || "");
  const [subtitle, setSubtitle] = useState(initialData?.subtitle || "");
  const [shortDescription, setShortDescription] = useState(initialData?.shortDescription || "");
  const [fullDescription, setFullDescription] = useState(initialData?.fullDescription || "");
  const [icon, setIcon] = useState(initialData?.icon || "FaBolt");
  const [bannerImage, setBannerImage] = useState(
    initialData?.bannerImage ||
      "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?q=80&w=1200&auto=format&fit=crop"
  );
  const [complianceText, setComplianceText] = useState(
    initialData?.compliance?.join(", ") || "BNBC, IEC, IEEE, NEC"
  );

  // Tab 2: Engineering Details
  const [problemsText, setProblemsText] = useState(initialData?.problems?.join("\n") || "");
  const [solutionsText, setSolutionsText] = useState(initialData?.solutions?.join("\n") || "");
  const [scopeText, setScopeText] = useState(initialData?.scopeOfWork?.join("\n") || "");

  // Tab 3: FAQs & Sectors
  const [faqs, setFaqs] = useState<Array<{ question: string; answer: string }>>(
    initialData?.faqs && initialData.faqs.length > 0
      ? initialData.faqs
      : [
          {
            question: "What engineering standards do your installations follow?",
            answer: "All deployments strictly comply with BNBC, IEC, IEEE, and NFPA engineering standards.",
          },
        ]
  );

  const [sectors, setSectors] = useState({
    residential: initialData?.sectors?.residential || emptySector("Residential", initialCode),
    commercial: initialData?.sectors?.commercial || emptySector("Commercial", initialCode),
    industrial: initialData?.sectors?.industrial || emptySector("Industrial", initialCode),
  });

  // Tab 2: Showcase Slider Images & Bottom-Left Overlay Text
  const seedGallery: CoreGallerySlide[] = (() => {
    const raw =
      Array.isArray(initialData?.gallery) && initialData.gallery.length > 0
        ? initialData.gallery
        : Array.isArray(initialData?.sectors?.gallery) && initialData.sectors.gallery.length > 0
        ? initialData.sectors.gallery
        : [];
    return raw.map((g: any) => ({
      image: g?.image || g?.url || "",
      badge: g?.badge || "",
      title: g?.title || "",
      subtitle: g?.subtitle || g?.description || "",
    }));
  })();
  const [gallery, setGallery] = useState<CoreGallerySlide[]>(seedGallery);

  const [brandPartnerIds, setBrandPartnerIds] = useState<string[]>(() => {
    const raw =
      Array.isArray(initialData?.brandPartnerIds) && initialData.brandPartnerIds.length > 0
        ? initialData.brandPartnerIds
        : Array.isArray(initialData?.sectors?.brandPartnerIds) && initialData.sectors.brandPartnerIds.length > 0
        ? initialData.sectors.brandPartnerIds
        : [];
    return raw.map((id) => String(id)).filter(Boolean);
  });

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!initialData?.slug) {
      setSlug(
        val
          .toLowerCase()
          .trim()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-+|-+$/g, "")
      );
    }
  };

  const uploadFile = async (file: File): Promise<string | null> => {
    const body = new FormData();
    body.append("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body });
    const data = await res.json();
    if (!res.ok || !data.url) {
      throw new Error(data.error || "Image upload failed");
    }
    return data.url;
  };

  const handleBannerUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingBanner(true);
    try {
      const url = await uploadFile(file);
      if (url) setBannerImage(url);
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setUploadingBanner(false);
    }
  };

  const handleBulkSlideUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    if (files.length === 0) return;
    setUploadingSlideIdx("bulk");
    setErrorMsg(null);
    try {
      const uploadedUrls: string[] = [];
      for (const file of files) {
        const url = await uploadFile(file);
        if (url) uploadedUrls.push(url);
      }
      if (uploadedUrls.length > 0) {
        setGallery((prev) => [
          ...prev,
          ...uploadedUrls.map((url, offset) => ({
            image: url,
            badge: "Turnkey Execution • 24/7 Support",
            title: `${title.trim() || code.trim() || "System"} - Installation #${prev.length + offset + 1}`,
            subtitle: shortDescription.trim() || fullDescription.trim() || "",
          })),
        ]);
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Slider image upload failed");
    } finally {
      setUploadingSlideIdx(null);
      e.target.value = "";
    }
  };

  const handleSingleSlideImageUpload = async (idx: number, file?: File) => {
    if (!file) return;
    setUploadingSlideIdx(idx);
    setErrorMsg(null);
    try {
      const url = await uploadFile(file);
      if (url) {
        setGallery((prev) => prev.map((item, i) => (i === idx ? { ...item, image: url } : item)));
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Slide image upload failed");
    } finally {
      setUploadingSlideIdx(null);
    }
  };

  const addEmptySlide = () => {
    setGallery((prev) => [
      ...prev,
      {
        image: bannerImage || "",
        badge: "Turnkey Execution • 24/7 Support",
        title: `${title.trim() || code.trim() || "System"} - Installation #${prev.length + 1}`,
        subtitle: shortDescription.trim() || "",
      },
    ]);
  };

  const moveSlide = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= gallery.length) return;
    setGallery((prev) => {
      const next = [...prev];
      const temp = next[idx];
      next[idx] = next[target];
      next[target] = temp;
      return next;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!title.trim() || !code.trim()) {
      setErrorMsg("Service Title and Service Code (e.g. PDCP) are required.");
      setActiveTab("basic");
      return;
    }

    const cleanSlug = (
      slug ||
      title
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
    ).toLowerCase();

    const cleanedGallery = gallery
      .filter((s) => s.image.trim() || s.title.trim() || s.subtitle.trim() || s.badge.trim())
      .map((s) => ({
        image: s.image.trim() || bannerImage,
        badge: s.badge.trim(),
        title: s.title.trim(),
        subtitle: s.subtitle.trim(),
      }));

    const payload = {
      id: initialData?.id || `s-${cleanSlug}-${Date.now()}`,
      slug: cleanSlug,
      code: code.trim().toUpperCase(),
      category,
      title: title.trim(),
      subtitle: subtitle.trim(),
      shortDescription: shortDescription.trim(),
      fullDescription: fullDescription.trim() || shortDescription.trim(),
      icon,
      bannerImage,
      gallery: cleanedGallery,
      compliance: complianceText
        .split(",")
        .map((c) => c.trim())
        .filter(Boolean),
      problems: problemsText
        .split("\n")
        .map((p) => p.trim())
        .filter(Boolean),
      solutions: solutionsText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      scopeOfWork: scopeText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      subServices: Array.isArray(initialData?.subServices) ? initialData.subServices : [],
      faqs: faqs.filter((f) => f.question.trim() && f.answer.trim()),
      sectors: {
        ...sectors,
        gallery: cleanedGallery,
        brandPartnerIds,
      },
    };

    setSaving(true);
    try {
      const endpoint = isEditing ? `/api/admin/services/${initialData!.id}` : `/api/admin/services`;
      const method = isEditing ? "PUT" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to save Core Service");
      }

      onSuccess(data.service, isEditing ? "update" : "create");
    } catch (err: any) {
      setErrorMsg(err.message || "Error saving service to database");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#0B1221] border border-white/[0.1] rounded-3xl w-full max-w-4xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="p-5 sm:p-6 border-b border-white/[0.08] flex items-center justify-between bg-[#0d1629]">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-blue-500/15 text-blue-400 border border-blue-500/30">
                {isEditing ? `EDIT: ${code}` : "NEW CORE SERVICE (PDCP STRUCTURE)"}
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-extrabold text-white mt-1">
              {isEditing ? `Configure ${initialData?.title}` : "Create Full MEP Core Service"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-[#111B2E] text-slate-400 hover:text-white flex items-center justify-center border border-white/[0.08]"
          >
            <FaTimes />
          </button>
        </div>

        {/* Modal Tabs */}
        <div className="px-5 sm:px-6 pt-3 border-b border-white/[0.08] flex flex-wrap gap-2 bg-[#0B1221]">
          {[
            { id: "basic", label: "1. Basic Info & Banner", icon: <FaCogs /> },
            { id: "slider", label: `2. Showcase Slider (${gallery.length})`, icon: <FaImages /> },
            { id: "engineering", label: "3. Problems, Solutions & Scope", icon: <FaExclamationTriangle /> },
            { id: "faqs_sectors", label: "4. FAQs & 3 Sectors", icon: <FaBuilding /> },
            { id: "brands", label: `5. Brand Partners (${brandPartnerIds.length})`, icon: <FaHandshake /> },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-3.5 py-2.5 text-xs font-bold flex items-center gap-2 border-b-2 transition-colors ${
                activeTab === tab.id
                  ? "border-blue-500 text-blue-400"
                  : "border-transparent text-slate-400 hover:text-white"
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5 text-xs sm:text-sm">
          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-300 text-xs font-semibold">
              {errorMsg}
            </div>
          )}

          {/* TAB 1: BASIC INFO */}
          {activeTab === "basic" && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-300">Pillar Category *</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as any)}
                    className="bg-[#111B2E] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-white focus:border-blue-500 focus:outline-none"
                  >
                    <option value="mechanical">Mechanical Solutions</option>
                    <option value="electrical">Electrical Solutions</option>
                    <option value="plumbing">Plumbing Solutions</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-300">Service Code * (like PDCP)</label>
                  <input
                    type="text"
                    required
                    value={code}
                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                    placeholder="e.g. PDCP or EVCS"
                    className="bg-[#111B2E] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-white font-mono focus:border-blue-500 focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-300">URL Slug *</label>
                  <input
                    type="text"
                    required
                    value={slug}
                    onChange={(e) => setSlug(e.target.value.toLowerCase())}
                    placeholder="e.g. pdcp or ev-charging"
                    className="bg-[#111B2E] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-white font-mono focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-300">Service Title *</label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => handleTitleChange(e.target.value)}
                    placeholder="e.g. Power Distribution & Control Panel"
                    className="bg-[#111B2E] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-white focus:border-blue-500 focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-300">Subtitle</label>
                  <input
                    type="text"
                    value={subtitle}
                    onChange={(e) => setSubtitle(e.target.value)}
                    placeholder="e.g. Custom Switchgear & Electrical Panels"
                    className="bg-[#111B2E] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-white focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-bold text-slate-300">Short Description</label>
                <textarea
                  rows={2}
                  value={shortDescription}
                  onChange={(e) => setShortDescription(e.target.value)}
                  placeholder="Concise 2-line summary for overview cards and banner..."
                  className="bg-[#111B2E] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-white focus:border-blue-500 focus:outline-none resize-none"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-bold text-slate-300">Full Engineering Description</label>
                <textarea
                  rows={3}
                  value={fullDescription}
                  onChange={(e) => setFullDescription(e.target.value)}
                  placeholder="Comprehensive technical narrative..."
                  className="bg-[#111B2E] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-white focus:border-blue-500 focus:outline-none resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-300">Compliance Standards (comma-separated)</label>
                  <input
                    type="text"
                    value={complianceText}
                    onChange={(e) => setComplianceText(e.target.value)}
                    placeholder="BNBC, IEC, IEEE, NEC"
                    className="bg-[#111B2E] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-white font-mono text-xs focus:border-blue-500 focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-300">Icon</label>
                  <select
                    value={icon}
                    onChange={(e) => setIcon(e.target.value)}
                    className="bg-[#111B2E] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-white focus:border-blue-500 focus:outline-none"
                  >
                    {ICON_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Banner Image */}
              <div className="flex flex-col gap-2">
                <label className="font-bold text-slate-300">Banner Image (URL or Upload)</label>
                <div className="flex flex-wrap items-center gap-3">
                  <input
                    type="text"
                    value={bannerImage}
                    onChange={(e) => setBannerImage(e.target.value)}
                    placeholder="https://images.unsplash.com/... or /uploads/..."
                    className="flex-1 min-w-[240px] bg-[#111B2E] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-white focus:border-blue-500 focus:outline-none"
                  />
                  <input
                    ref={bannerInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleBannerUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => bannerInputRef.current?.click()}
                    disabled={uploadingBanner}
                    className="px-4 py-2.5 rounded-xl bg-[#111B2E] hover:bg-slate-800 text-slate-200 font-bold text-xs border border-white/[0.08] flex items-center gap-2"
                  >
                    <FaUpload />
                    <span>{uploadingBanner ? "Uploading..." : "Upload Image"}</span>
                  </button>
                </div>
                {bannerImage && (
                  <div className="relative h-32 w-full rounded-xl overflow-hidden border border-white/[0.08] mt-1">
                    <Image src={bannerImage} alt="Banner Preview" fill className="object-cover" />
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: SHOWCASE SLIDER IMAGES & BOTTOM-LEFT OVERLAY TEXT */}
          {activeTab === "slider" && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-[#111B2E] border border-blue-500/20 flex flex-wrap items-center justify-between gap-3">
                <div className="space-y-0.5 max-w-xl">
                  <h4 className="font-bold text-white text-sm flex items-center gap-2">
                    <FaImages className="text-blue-400" />
                    <span>Field Engineering & System Showcase Slider</span>
                  </h4>
                  <p className="text-xs text-slate-400">
                    Upload multiple slider photos and customize the bottom-left overlay card (Badge, Overlay Title, and Description) for each slide.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <input
                    ref={bulkSlideInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleBulkSlideUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => bulkSlideInputRef.current?.click()}
                    disabled={uploadingSlideIdx === "bulk"}
                    className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-bold flex items-center gap-2"
                  >
                    <FaUpload />
                    <span>{uploadingSlideIdx === "bulk" ? "Uploading..." : "Upload Slide Image(s)"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={addEmptySlide}
                    className="px-3.5 py-2 rounded-xl bg-[#0B1221] hover:bg-slate-800 text-slate-200 text-xs font-bold border border-white/[0.08] flex items-center gap-2"
                  >
                    <FaPlus />
                    <span>Add Slide by URL</span>
                  </button>
                </div>
              </div>

              {gallery.length === 0 ? (
                <div className="p-8 rounded-2xl bg-[#111B2E]/60 border border-dashed border-white/[0.12] text-center space-y-2">
                  <FaImages className="mx-auto text-2xl text-slate-500" />
                  <p className="text-xs font-semibold text-slate-300">
                    No custom showcase slides added yet.
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Click &quot;Upload Slide Image(s)&quot; or &quot;Add Slide by URL&quot; above to add slider images and bottom-left overlay text.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {gallery.map((slide, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-2xl bg-[#111B2E] border border-white/[0.08] space-y-3"
                    >
                      <div className="flex items-center justify-between gap-2 pb-2 border-b border-white/[0.06]">
                        <span className="px-2.5 py-1 rounded-lg bg-blue-500/15 text-blue-400 font-mono font-bold text-[11px] border border-blue-500/25">
                          Slide #{idx + 1}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => moveSlide(idx, -1)}
                            disabled={idx === 0}
                            title="Move Slide Up"
                            className="p-1.5 rounded-lg bg-[#0B1221] text-slate-400 hover:text-white disabled:opacity-30 border border-white/[0.08]"
                          >
                            <FaArrowUp className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveSlide(idx, 1)}
                            disabled={idx === gallery.length - 1}
                            title="Move Slide Down"
                            className="p-1.5 rounded-lg bg-[#0B1221] text-slate-400 hover:text-white disabled:opacity-30 border border-white/[0.08]"
                          >
                            <FaArrowDown className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setGallery((prev) => prev.filter((_, i) => i !== idx))}
                            title="Remove Slide"
                            className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 border border-rose-500/20"
                          >
                            <FaTrashAlt className="w-3 h-3" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
                        {/* Left Preview */}
                        <div className="md:col-span-5 space-y-2">
                          <div className="relative h-40 w-full rounded-xl overflow-hidden border border-white/[0.08] bg-[#0B1221]">
                            {slide.image ? (
                              <Image
                                src={slide.image}
                                alt={slide.title || `Slide ${idx + 1}`}
                                fill
                                className="object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-slate-600 text-xs">
                                No Image Selected
                              </div>
                            )}
                            {/* Mini bottom-left overlay preview */}
                            <div className="absolute inset-x-2 bottom-2 p-2.5 rounded-lg bg-slate-900/85 backdrop-blur-sm border border-white/10">
                              <div className="flex flex-wrap items-center gap-1 mb-1">
                                <span className="px-1.5 py-0.5 rounded bg-amber-500 text-slate-900 text-[8px] font-bold uppercase">
                                  {code.trim() || "MEP"} SYSTEM
                                </span>
                                {slide.badge && (
                                  <span className="px-1.5 py-0.5 rounded bg-white/10 text-white text-[8px]">
                                    {slide.badge}
                                  </span>
                                )}
                              </div>
                              <p className="text-[11px] font-bold text-white line-clamp-1">
                                {slide.title || `${title || "Service"} Installation #${idx + 1}`}
                              </p>
                              <p className="text-[9px] text-slate-300 line-clamp-2 mt-0.5">
                                {slide.subtitle || shortDescription || "Overlay description text..."}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              value={slide.image}
                              onChange={(e) =>
                                setGallery((prev) =>
                                  prev.map((item, i) => (i === idx ? { ...item, image: e.target.value } : item))
                                )
                              }
                              placeholder="Image URL or /uploads/..."
                              className="flex-1 min-w-0 bg-[#0B1221] border border-white/[0.08] rounded-lg px-2.5 py-1.5 text-[11px] text-white focus:border-blue-500 focus:outline-none"
                            />
                            <label className="cursor-pointer px-2.5 py-1.5 rounded-lg bg-[#0B1221] hover:bg-slate-800 text-slate-200 font-bold text-[11px] border border-white/[0.08] flex items-center gap-1.5 shrink-0">
                              <FaUpload className="w-3 h-3" />
                              <span>{uploadingSlideIdx === idx ? "..." : "Upload"}</span>
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => {
                                  handleSingleSlideImageUpload(idx, e.target.files?.[0]);
                                  e.target.value = "";
                                }}
                                className="hidden"
                              />
                            </label>
                          </div>
                        </div>

                        {/* Right Bottom-Left Overlay Text Fields */}
                        <div className="md:col-span-7 space-y-2.5">
                          <div className="flex flex-col gap-1">
                            <label className="text-[11px] font-bold text-slate-300">
                              Bottom-Left Badge Tag
                            </label>
                            <input
                              type="text"
                              value={slide.badge}
                              onChange={(e) =>
                                setGallery((prev) =>
                                  prev.map((item, i) => (i === idx ? { ...item, badge: e.target.value } : item))
                                )
                              }
                              placeholder="e.g. Turnkey Execution • 24/7 Support"
                              className="bg-[#0B1221] border border-white/[0.08] rounded-lg px-3 py-2 text-xs text-white focus:border-blue-500 focus:outline-none"
                            />
                          </div>

                          <div className="flex flex-col gap-1">
                            <label className="text-[11px] font-bold text-slate-300">
                              Bottom-Left Overlay Title
                            </label>
                            <input
                              type="text"
                              value={slide.title}
                              onChange={(e) =>
                                setGallery((prev) =>
                                  prev.map((item, i) => (i === idx ? { ...item, title: e.target.value } : item))
                                )
                              }
                              placeholder="e.g. CDSP - Turnkey Engineering Execution"
                              className="bg-[#0B1221] border border-white/[0.08] rounded-lg px-3 py-2 text-xs text-white focus:border-blue-500 focus:outline-none"
                            />
                          </div>

                          <div className="flex flex-col gap-1">
                            <label className="text-[11px] font-bold text-slate-300">
                              Bottom-Left Overlay Description Text
                            </label>
                            <textarea
                              rows={3}
                              value={slide.subtitle}
                              onChange={(e) =>
                                setGallery((prev) =>
                                  prev.map((item, i) => (i === idx ? { ...item, subtitle: e.target.value } : item))
                                )
                              }
                              placeholder="Text shown at the bottom-left overlay box on this slider image..."
                              className="bg-[#0B1221] border border-white/[0.08] rounded-lg px-3 py-2 text-xs text-white focus:border-blue-500 focus:outline-none resize-none"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: PROBLEMS, SOLUTIONS & SCOPE */}
          {activeTab === "engineering" && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-rose-300">Industry Pain Points / Problems (1 per line)</label>
                  <textarea
                    rows={5}
                    value={problemsText}
                    onChange={(e) => setProblemsText(e.target.value)}
                    placeholder="Low power factor surcharge penalties&#10;Overheating in legacy switchboards&#10;Lack of centralized motor control"
                    className="bg-[#111B2E] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-white text-xs focus:border-rose-500 focus:outline-none resize-none"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-emerald-300">Engineered Solutions (1 per line)</label>
                  <textarea
                    rows={5}
                    value={solutionsText}
                    onChange={(e) => setSolutionsText(e.target.value)}
                    placeholder="Automatic PFI plants achieving 0.99 PF&#10;Form-4 segmented LT panels&#10;VFD-integrated smart MCC panels"
                    className="bg-[#111B2E] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-white text-xs focus:border-emerald-500 focus:outline-none resize-none"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-bold text-blue-300">Detailed Scope of Work Steps (1 per line)</label>
                <textarea
                  rows={4}
                  value={scopeText}
                  onChange={(e) => setScopeText(e.target.value)}
                  placeholder="Short-circuit thermal analysis & panel drafting&#10;Busbar fabrication & dielectric withstand testing&#10;Relay logic programming & digital metering&#10;On-site installation and thermography testing"
                  className="bg-[#111B2E] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-white text-xs focus:border-blue-500 focus:outline-none resize-none"
                />
              </div>
            </div>
          )}

          {/* TAB 4: FAQS & 3 SECTORS */}
          {activeTab === "faqs_sectors" && (
            <div className="space-y-6">
              {/* FAQs */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-white flex items-center gap-2">
                    <FaQuestionCircle className="text-blue-400" />
                    <span>Technical FAQs</span>
                  </h4>
                  <button
                    type="button"
                    onClick={() => setFaqs((prev) => [...prev, { question: "", answer: "" }])}
                    className="px-3 py-1.5 rounded-lg bg-[#111B2E] hover:bg-slate-800 text-blue-400 text-xs font-bold border border-white/[0.08]"
                  >
                    + Add FAQ
                  </button>
                </div>

                {faqs.map((f, idx) => (
                  <div key={idx} className="p-3.5 rounded-xl bg-[#111B2E] border border-white/[0.08] space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <input
                        type="text"
                        value={f.question}
                        onChange={(e) =>
                          setFaqs((prev) =>
                            prev.map((item, i) => (i === idx ? { ...item, question: e.target.value } : item))
                          )
                        }
                        placeholder="Question..."
                        className="flex-1 bg-[#0B1221] border border-white/[0.08] rounded-lg px-3 py-1.5 text-xs text-white"
                      />
                      <button
                        type="button"
                        onClick={() => setFaqs((prev) => prev.filter((_, i) => i !== idx))}
                        className="text-rose-400 hover:text-rose-300 text-xs px-2"
                      >
                        <FaTrashAlt />
                      </button>
                    </div>
                    <textarea
                      rows={2}
                      value={f.answer}
                      onChange={(e) =>
                        setFaqs((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, answer: e.target.value } : item))
                        )
                      }
                      placeholder="Answer..."
                      className="w-full bg-[#0B1221] border border-white/[0.08] rounded-lg px-3 py-1.5 text-xs text-white resize-none"
                    />
                  </div>
                ))}
              </div>

              {/* 3 Sector Breakdown */}
              <div className="space-y-3 pt-4 border-t border-white/[0.08]">
                <h4 className="font-bold text-white flex items-center gap-2">
                  <FaBuilding className="text-amber-400" />
                  <span>Sector Breakdown (Residential, Commercial, Industrial)</span>
                </h4>

                {(["residential", "commercial", "industrial"] as const).map((secKey) => (
                  <div key={secKey} className="p-4 rounded-xl bg-[#111B2E] border border-white/[0.08] space-y-2.5">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
                      {secKey} Sector
                    </span>
                    <input
                      type="text"
                      value={sectors[secKey].title}
                      onChange={(e) =>
                        setSectors((prev) => ({
                          ...prev,
                          [secKey]: { ...prev[secKey], title: e.target.value },
                        }))
                      }
                      placeholder={`${secKey} sector title...`}
                      className="w-full bg-[#0B1221] border border-white/[0.08] rounded-lg px-3 py-1.5 text-xs text-white"
                    />
                    <textarea
                      rows={2}
                      value={sectors[secKey].overview}
                      onChange={(e) =>
                        setSectors((prev) => ({
                          ...prev,
                          [secKey]: { ...prev[secKey], overview: e.target.value },
                        }))
                      }
                      placeholder={`${secKey} overview...`}
                      className="w-full bg-[#0B1221] border border-white/[0.08] rounded-lg px-3 py-1.5 text-xs text-white resize-none"
                    />
                    <textarea
                      rows={3}
                      value={(sectors[secKey].features || []).join("\n")}
                      onChange={(e) =>
                        setSectors((prev) => ({
                          ...prev,
                          [secKey]: { ...prev[secKey], features: e.target.value.split("\n") },
                        }))
                      }
                      placeholder="Key sector capabilities (1 per line)..."
                      className="w-full bg-[#0B1221] border border-white/[0.08] rounded-lg px-3 py-1.5 text-xs text-white font-mono resize-none"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: OFFICIAL BRAND PARTNERS */}
          {activeTab === "brands" && (
            <BrandLogosEditor
              value={brandPartnerIds}
              onChange={setBrandPartnerIds}
              title={`${code || "Division"} Brand & Equipment Partners`}
              description="Tick the partners you want to display at the bottom of this Core Service page right above the Request Quotation CTA."
            />
          )}

          {/* Footer Submit */}
          <div className="pt-4 border-t border-white/[0.08] flex items-center justify-between gap-3">
            <span className="text-[11px] text-slate-400 flex items-center gap-1.5">
              <FaCheckCircle className="text-emerald-400" />
              <span>Saves directly to Supabase PostgreSQL</span>
            </span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl bg-[#111B2E] text-slate-300 hover:text-white text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-xs font-extrabold flex items-center gap-2 shadow-lg shadow-blue-600/30"
              >
                <FaSave />
                <span>{saving ? "Saving to Database..." : isEditing ? "Update Core Service" : "Publish Core Service"}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
