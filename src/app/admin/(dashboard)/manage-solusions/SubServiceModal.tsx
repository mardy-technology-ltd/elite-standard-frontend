"use client";

import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";
import {
  FaTimes,
  FaUpload,
  FaPlus,
  FaTrashAlt,
  FaSave,
  FaCogs,
  FaImages,
  FaLightbulb,
  FaQuestionCircle,
  FaCheckCircle,
} from "react-icons/fa";
import { NestedSubServiceDraft } from "./CoreServiceModal";
import BrandLogosEditor, { prefetchBrandPartners } from "@/components/admin/BrandLogosEditor";
import SubServiceKeyActionsEditor from "@/components/admin/SubServiceKeyActionsEditor";
import {
  KeyActionItem,
  DEFAULT_KEY_ACTIONS_SUBTITLE,
  normalizeKeyActions,
} from "@/lib/mockData";

export interface CoreOptionItem {
  id: string;
  slug: string;
  code: string;
  title: string;
  category: "mechanical" | "electrical" | "plumbing";
  bannerImage: string;
  compliance: string[];
  problems: string[];
  solutions: string[];
  faqs: Array<{ question: string; answer: string }>;
}

export interface SubServiceModalInitial {
  id?: string;
  slug?: string;
  standaloneDbId?: string;
  category: "mechanical" | "electrical" | "plumbing";
  parentCoreSlug: string;
  title: string;
  subtitle?: string;
  shortDescription?: string;
  fullDescription?: string;
  features: string[];
  bannerImage: string;
  sliderImages?: string[];
  problems?: string[];
  solutions?: string[];
  faqs?: Array<{ question: string; answer: string }>;
  compliance?: string[];
  brandPartnerIds?: string[];
  keyActionsSubtitle?: string;
  keyActions?: KeyActionItem[];
}

interface SubServiceModalProps {
  initialData: SubServiceModalInitial | null;
  coreOptions: CoreOptionItem[];
  defaultCategory: "mechanical" | "electrical" | "plumbing";
  defaultParentSlug: string;
  onClose: () => void;
  onSave: (payload: {
    parentCoreSlug: string;
    subService: NestedSubServiceDraft;
    standaloneDbId?: string;
    isEdit: boolean;
    originalId?: string;
    originalSlug?: string;
  }) => Promise<void>;
}

export default function SubServiceModal({
  initialData,
  coreOptions,
  defaultCategory,
  defaultParentSlug,
  onClose,
  onSave,
}: SubServiceModalProps) {
  const isEditing = Boolean(initialData?.id);
  const [activeTab, setActiveTab] = useState<"general" | "media" | "scope" | "faqs">("general");

  useEffect(() => {
    prefetchBrandPartners();
  }, []);
  const [saving, setSaving] = useState(false);
  const [uploadingBanner, setUploadingBanner] = useState(false);
  const [uploadingSlide, setUploadingSlide] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const bannerInputRef = useRef<HTMLInputElement>(null);
  const slideInputRef = useRef<HTMLInputElement>(null);

  const initialParent =
    coreOptions.find((c) => c.slug === (initialData?.parentCoreSlug || defaultParentSlug)) ||
    coreOptions[0];

  const [category, setCategory] = useState<"mechanical" | "electrical" | "plumbing">(
    initialData?.category || initialParent?.category || defaultCategory
  );
  const [parentSlug, setParentSlug] = useState<string>(
    initialData?.parentCoreSlug || initialParent?.slug || defaultParentSlug
  );
  const [title, setTitle] = useState(initialData?.title || "");
  const [slug, setSlug] = useState(initialData?.slug || "");
  const [subtitle, setSubtitle] = useState(initialData?.subtitle || "");
  const [shortDesc, setShortDesc] = useState(initialData?.shortDescription || "");
  const [fullDesc, setFullDesc] = useState(initialData?.fullDescription || "");
  const [complianceText, setComplianceText] = useState(
    (initialData?.compliance && initialData.compliance.length > 0
      ? initialData.compliance
      : initialParent?.compliance || ["BNBC", "ASHRAE", "NFPA"]
    ).join(", ")
  );

  // Tab 2: Media & Slider Gallery
  const [bannerImage, setBannerImage] = useState(
    initialData?.bannerImage ||
      initialParent?.bannerImage ||
      "https://images.unsplash.com/photo-1581092160607-ee22621dd758?q=80&w=1200&auto=format&fit=crop"
  );
  const [sliderImages, setSliderImages] = useState<string[]>(
    initialData?.sliderImages && initialData.sliderImages.length > 0
      ? initialData.sliderImages
      : initialData?.bannerImage
      ? [initialData.bannerImage]
      : []
  );
  const [newSlideUrl, setNewSlideUrl] = useState("");
  const [brandPartnerIds, setBrandPartnerIds] = useState<string[]>(initialData?.brandPartnerIds || []);
  const [keyActionsSubtitle, setKeyActionsSubtitle] = useState<string>(
    initialData?.keyActionsSubtitle ?? DEFAULT_KEY_ACTIONS_SUBTITLE
  );
  const [keyActions, setKeyActions] = useState<KeyActionItem[]>(() =>
    normalizeKeyActions(initialData?.keyActions)
  );

  // Tab 3: Solutions We Cover, Pain Points & Turnkey Solutions
  const [featuresText, setFeaturesText] = useState(
    (initialData?.features && initialData.features.length > 0
      ? initialData.features
      : ["Turnkey Supply & Install", "BNBC & IEC Compliance", "Preventive Maintenance", "24/7 Corporate Support"]
    ).join("\n")
  );
  const [problemsText, setProblemsText] = useState(
    (initialData?.problems && initialData.problems.length > 0
      ? initialData.problems
      : initialParent?.problems || []
    ).join("\n")
  );
  const [solutionsText, setSolutionsText] = useState(
    (initialData?.solutions && initialData.solutions.length > 0
      ? initialData.solutions
      : initialParent?.solutions || []
    ).join("\n")
  );

  // Tab 4: Technical FAQs
  const [faqs, setFaqs] = useState<Array<{ question: string; answer: string }>>(
    initialData?.faqs && initialData.faqs.length > 0
      ? initialData.faqs
      : initialParent?.faqs && initialParent.faqs.length > 0
      ? initialParent.faqs
      : [
          {
            question: "How long does turnkey implementation take?",
            answer:
              "Project timelines depend on facility capacity and design blueprints, typically ranging from 4 to 12 weeks.",
          },
          {
            question: "Do you provide safety compliance and OEM warranty certificates?",
            answer:
              "Yes, all installations comply fully with BNBC, NFPA, and international standards, backed by 24/7 SLA support.",
          },
        ]
  );

  const uploadFile = async (file: File): Promise<string> => {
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
      setBannerImage(url);
      if (sliderImages.length === 0) setSliderImages([url]);
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setUploadingBanner(false);
      if (bannerInputRef.current) bannerInputRef.current.value = "";
    }
  };

  const handleSlideUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingSlide(true);
    try {
      const url = await uploadFile(file);
      setSliderImages((prev) => [...prev, url]);
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setUploadingSlide(false);
      if (slideInputRef.current) slideInputRef.current.value = "";
    }
  };

  const handleAddSlideUrl = () => {
    if (!newSlideUrl.trim()) return;
    setSliderImages((prev) => [...prev, newSlideUrl.trim()]);
    setNewSlideUrl("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!title.trim()) {
      setErrorMsg("Sub-Service Title is required.");
      setActiveTab("general");
      return;
    }

    const cleanSlug = (
      slug.trim() ||
      title
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
    ).toLowerCase();

    const subObj: NestedSubServiceDraft = {
      id: initialData?.id || `ss-${parentSlug}-${Date.now()}`,
      slug: cleanSlug,
      title: title.trim(),
      subtitle: subtitle.trim(),
      shortDesc: shortDesc.trim(),
      fullDesc: fullDesc.trim() || shortDesc.trim(),
      features: featuresText
        .split("\n")
        .map((f) => f.trim())
        .filter(Boolean),
      image: bannerImage,
      sliderImages: sliderImages.length > 0 ? sliderImages : bannerImage ? [bannerImage] : [],
      problems: problemsText
        .split("\n")
        .map((p) => p.trim())
        .filter(Boolean),
      solutions: solutionsText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      faqs: faqs.filter((f) => f.question.trim() && f.answer.trim()),
      compliance: complianceText
        .split(",")
        .map((c) => c.trim())
        .filter(Boolean),
      keyActionsSubtitle: keyActionsSubtitle.trim() || DEFAULT_KEY_ACTIONS_SUBTITLE,
      keyActions,
      brandPartnerIds,
      sectors: {
        brandPartnerIds,
        keyActionsSubtitle: keyActionsSubtitle.trim() || DEFAULT_KEY_ACTIONS_SUBTITLE,
        keyActions,
      },
    };

    setSaving(true);
    try {
      await onSave({
        parentCoreSlug: parentSlug,
        subService: subObj,
        standaloneDbId: initialData?.standaloneDbId,
        isEdit: isEditing,
        originalId: initialData?.id,
        originalSlug: initialData?.slug,
      });
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to save Sub-Service");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#0B1221] border border-white/[0.1] rounded-3xl w-full max-w-4xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-5 sm:p-6 border-b border-white/[0.08] flex items-center justify-between bg-[#0d1629]">
          <div>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-blue-500/15 text-blue-400 border border-blue-500/30">
              {isEditing ? "EDIT SUB-SERVICE" : "NEW SUB-SERVICE"}
            </span>
            <h3 className="text-lg sm:text-xl font-extrabold text-white mt-1">
              {isEditing ? `Edit: ${initialData?.title}` : "Add New MEP Sub-Service"}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-[#111B2E] text-slate-400 hover:text-white flex items-center justify-center border border-white/[0.08]"
          >
            <FaTimes />
          </button>
        </div>

        {/* 4 Tabs matching Sub-Service Public Page Sections */}
        <div className="px-5 sm:px-6 pt-3 border-b border-white/[0.08] flex flex-wrap gap-2 bg-[#0B1221]">
          {[
            { id: "general", label: "1. General & Overview", icon: <FaCogs /> },
            { id: "media", label: `2. Banner & Slider (${sliderImages.length})`, icon: <FaImages /> },
            { id: "scope", label: "3. Solutions, Problems & Fixes", icon: <FaLightbulb /> },
            { id: "faqs", label: `4. Technical FAQs (${faqs.length})`, icon: <FaQuestionCircle /> },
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

        {/* Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5 text-xs sm:text-sm">
          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-300 text-xs font-semibold">
              {errorMsg}
            </div>
          )}

          {/* TAB 1: GENERAL & ENGINEERING OVERVIEW */}
          {activeTab === "general" && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-300">Discipline Pillar *</label>
                  <select
                    value={category}
                    onChange={(e) => {
                      const cat = e.target.value as "mechanical" | "electrical" | "plumbing";
                      setCategory(cat);
                      const first = coreOptions.find((c) => c.category === cat);
                      if (first) setParentSlug(first.slug);
                    }}
                    className="bg-[#111B2E] border border-white/[0.08] focus:border-blue-500 rounded-xl px-3.5 py-2.5 text-white focus:outline-none"
                  >
                    <option value="mechanical">Mechanical Solutions</option>
                    <option value="electrical">Electrical Solutions</option>
                    <option value="plumbing">Plumbing Solutions</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-300">Parent Core Service *</label>
                  <select
                    value={parentSlug}
                    onChange={(e) => setParentSlug(e.target.value)}
                    className="bg-[#111B2E] border border-white/[0.08] focus:border-blue-500 rounded-xl px-3.5 py-2.5 text-white focus:outline-none"
                  >
                    {coreOptions
                      .filter((c) => c.category === category)
                      .map((c) => (
                        <option key={c.slug} value={c.slug}>
                          {c.title} ({c.code})
                        </option>
                      ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-300">Sub-Service Title *</label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => {
                      const val = e.target.value;
                      setTitle(val);
                      if (!isEditing) {
                        setSlug(
                          val
                            .toLowerCase()
                            .trim()
                            .replace(/[^a-z0-9]+/g, "-")
                            .replace(/^-+|-+$/g, "")
                        );
                      }
                    }}
                    placeholder="e.g. Cleanroom AHU & HEPA Filtration"
                    className="bg-[#111B2E] border border-white/[0.08] focus:border-blue-500 rounded-xl px-3.5 py-2.5 text-white focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-300">URL Slug *</label>
                  <input
                    type="text"
                    required
                    value={slug}
                    onChange={(e) => setSlug(e.target.value.toLowerCase())}
                    placeholder="e.g. cleanroom"
                    className="bg-[#111B2E] border border-white/[0.08] focus:border-blue-500 rounded-xl px-3.5 py-2.5 text-white font-mono focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-amber-300">Hero Subtitle / Tagline</label>
                  <input
                    type="text"
                    value={subtitle}
                    onChange={(e) => setSubtitle(e.target.value)}
                    placeholder="e.g. ISO Class 5-8 sterile cleanroom air handling solutions."
                    className="bg-[#111B2E] border border-white/[0.08] focus:border-blue-500 rounded-xl px-3.5 py-2.5 text-white focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-300">Safety Standards / Compliance</label>
                  <input
                    type="text"
                    value={complianceText}
                    onChange={(e) => setComplianceText(e.target.value)}
                    placeholder="BNBC, ASHRAE, SMACNA, NFPA"
                    className="bg-[#111B2E] border border-white/[0.08] focus:border-blue-500 rounded-xl px-3.5 py-2.5 text-white font-mono text-xs focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-bold text-slate-300">Short Description (Hero Summary)</label>
                <textarea
                  rows={2}
                  value={shortDesc}
                  onChange={(e) => setShortDesc(e.target.value)}
                  placeholder="Brief 1-2 line summary shown in the Hero section & cards..."
                  className="bg-[#111B2E] border border-white/[0.08] focus:border-blue-500 rounded-xl px-3.5 py-2.5 text-white focus:outline-none resize-none"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-bold text-slate-300">Full Engineering Overview</label>
                <textarea
                  rows={4}
                  value={fullDesc}
                  onChange={(e) => setFullDesc(e.target.value)}
                  placeholder="Detailed technical writeup displayed in the Engineering Overview card..."
                  className="bg-[#111B2E] border border-white/[0.08] focus:border-blue-500 rounded-xl px-3.5 py-2.5 text-white focus:outline-none resize-none"
                />
              </div>

              <SubServiceKeyActionsEditor
                subtitle={keyActionsSubtitle}
                onSubtitleChange={setKeyActionsSubtitle}
                actions={keyActions}
                onActionsChange={setKeyActions}
              />
            </div>
          )}

          {/* TAB 2: BANNER & MULTI-SLIDE GALLERY */}
          {activeTab === "media" && (
            <div className="space-y-5">
              {/* Primary Banner */}
              <div className="p-4 rounded-2xl bg-[#111B2E] border border-white/[0.08] space-y-3">
                <label className="font-bold text-slate-200 block">Primary Thumbnail / Hero Image</label>
                <div className="flex flex-wrap gap-2">
                  <input
                    type="text"
                    value={bannerImage}
                    onChange={(e) => setBannerImage(e.target.value)}
                    placeholder="https://images.unsplash.com/... or /uploads/..."
                    className="flex-1 min-w-[220px] bg-[#0B1221] border border-white/[0.08] rounded-xl px-3.5 py-2 text-xs text-white focus:border-blue-500 focus:outline-none"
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
                    className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-1.5 disabled:opacity-50"
                  >
                    <FaUpload />
                    <span>{uploadingBanner ? "Uploading..." : "Upload Image"}</span>
                  </button>
                </div>
                {bannerImage && (
                  <div className="relative h-44 w-full rounded-xl overflow-hidden border border-white/[0.08]">
                    <Image src={bannerImage} alt="Banner Preview" fill className="object-cover" />
                  </div>
                )}
              </div>

              {/* Multi-Image Slider Showcase */}
              <div className="p-4 rounded-2xl bg-[#111B2E] border border-white/[0.08] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <label className="font-bold text-slate-200 block">
                      Showcase Slider Images ({sliderImages.length} Slides)
                    </label>
                    <p className="text-[11px] text-slate-400">
                      Photos shown in the interactive Engineering Deployment slider on the page.
                    </p>
                  </div>
                  <input
                    ref={slideInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleSlideUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => slideInputRef.current?.click()}
                    disabled={uploadingSlide}
                    className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 disabled:opacity-50"
                  >
                    <FaUpload />
                    <span>{uploadingSlide ? "Uploading..." : "+ Upload Slide"}</span>
                  </button>
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newSlideUrl}
                    onChange={(e) => setNewSlideUrl(e.target.value)}
                    placeholder="Or paste slide image URL and click Add..."
                    className="flex-1 bg-[#0B1221] border border-white/[0.08] rounded-xl px-3.5 py-2 text-xs text-white focus:border-blue-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddSlideUrl}
                    className="px-4 py-2 rounded-xl bg-[#0B1221] hover:bg-slate-800 text-blue-400 border border-blue-500/30 text-xs font-bold"
                  >
                    + Add URL
                  </button>
                </div>

                {sliderImages.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
                    {sliderImages.map((imgUrl, sIdx) => (
                      <div
                        key={sIdx}
                        className="relative h-28 rounded-xl overflow-hidden border border-white/[0.1] group bg-slate-950"
                      >
                        <Image src={imgUrl} alt={`Slide ${sIdx + 1}`} fill className="object-cover" />
                        <span className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-black/75 text-[10px] font-mono text-white">
                          #{sIdx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => setSliderImages((prev) => prev.filter((_, i) => i !== sIdx))}
                          className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-rose-600 hover:bg-rose-500 text-white flex items-center justify-center text-[10px] shadow"
                          title="Remove slide"
                        >
                          <FaTimes />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <BrandLogosEditor
                value={brandPartnerIds}
                onChange={setBrandPartnerIds}
                title="Select Sub-Service Brand Partners"
                description="Tick existing partners to display on this Sub-Service page."
              />
            </div>
          )}

          {/* TAB 3: SOLUTIONS WE COVER, PAIN POINTS & ENGINEERED SOLUTIONS */}
          {activeTab === "scope" && (
            <div className="space-y-4">
              <div className="flex flex-col gap-1.5">
                <label className="font-bold text-amber-300">
                  Solutions We Cover &amp; BOQ Scope Options (1 per line)
                </label>
                <p className="text-[11px] text-slate-400">
                  Shown as interactive dark-blue/gold pills on the page and in the Request BOQ dropdown.
                </p>
                <textarea
                  rows={4}
                  value={featuresText}
                  onChange={(e) => setFeaturesText(e.target.value)}
                  placeholder="Terminal H14 HEPA filter modules&#10;Dehumidification wheel units&#10;Cascading room differential pressure monitoring"
                  className="bg-[#111B2E] border border-white/[0.08] focus:border-blue-500 rounded-xl px-3.5 py-2.5 text-white font-mono text-xs focus:outline-none resize-none"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-rose-300">
                    Client Pain Points &amp; Vulnerabilities (1 per line)
                  </label>
                  <textarea
                    rows={5}
                    value={problemsText}
                    onChange={(e) => setProblemsText(e.target.value)}
                    placeholder="High energy consumption in conventional cooling&#10;Uneven temperature & humidity control"
                    className="bg-[#111B2E] border border-rose-500/30 focus:border-rose-500 rounded-xl px-3.5 py-2.5 text-white text-xs focus:outline-none resize-none"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-emerald-300">
                    Engineered Turnkey Solutions (1 per line)
                  </label>
                  <textarea
                    rows={5}
                    value={solutionsText}
                    onChange={(e) => setSolutionsText(e.target.value)}
                    placeholder="Precision cleanroom AHU with VFD integration&#10;Automated BMS environmental telemetry"
                    className="bg-[#111B2E] border border-emerald-500/30 focus:border-emerald-500 rounded-xl px-3.5 py-2.5 text-white text-xs focus:outline-none resize-none"
                  />
                </div>
              </div>

              <SubServiceKeyActionsEditor
                subtitle={keyActionsSubtitle}
                onSubtitleChange={setKeyActionsSubtitle}
                actions={keyActions}
                onActionsChange={setKeyActions}
              />
            </div>
          )}

          {/* TAB 4: TECHNICAL FAQS */}
          {activeTab === "faqs" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-bold text-white block">
                    Technical Clarifications &amp; Project Execution (FAQs)
                  </span>
                  <span className="text-[11px] text-slate-400">
                    Displayed in the accordion FAQ card on the Sub-Service page.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setFaqs((prev) => [...prev, { question: "", answer: "" }])}
                  className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-1.5"
                >
                  <FaPlus className="text-[10px]" />
                  <span>Add FAQ</span>
                </button>
              </div>

              <div className="space-y-3">
                {faqs.map((faq, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl bg-[#111B2E] border border-white/[0.08] space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[11px] font-bold text-blue-400">FAQ #{idx + 1}</span>
                      <button
                        type="button"
                        onClick={() => setFaqs((prev) => prev.filter((_, i) => i !== idx))}
                        className="text-rose-400 hover:text-rose-300 text-xs flex items-center gap-1"
                      >
                        <FaTrashAlt className="text-[10px]" />
                        <span>Remove</span>
                      </button>
                    </div>
                    <input
                      type="text"
                      value={faq.question}
                      onChange={(e) =>
                        setFaqs((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, question: e.target.value } : item))
                        )
                      }
                      placeholder="Question..."
                      className="w-full bg-[#0B1221] border border-white/[0.08] rounded-xl px-3 py-2 text-xs text-white focus:border-blue-500 focus:outline-none"
                    />
                    <textarea
                      rows={2}
                      value={faq.answer}
                      onChange={(e) =>
                        setFaqs((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, answer: e.target.value } : item))
                        )
                      }
                      placeholder="Answer..."
                      className="w-full bg-[#0B1221] border border-white/[0.08] rounded-xl px-3 py-2 text-xs text-white focus:border-blue-500 focus:outline-none resize-none"
                    />
                  </div>
                ))}
              </div>

              <SubServiceKeyActionsEditor
                subtitle={keyActionsSubtitle}
                onSubtitleChange={setKeyActionsSubtitle}
                actions={keyActions}
                onActionsChange={setKeyActions}
              />
            </div>
          )}

          {/* Modal Footer */}
          <div className="pt-4 border-t border-white/[0.08] flex items-center justify-between gap-3">
            <span className="text-[11px] text-slate-400 flex items-center gap-1.5">
              <FaCheckCircle className="text-emerald-400" />
              <span>Saves all fields directly to Supabase PostgreSQL</span>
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
                <span>{saving ? "Saving..." : isEditing ? "Update Sub-Service" : "Save Sub-Service"}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
