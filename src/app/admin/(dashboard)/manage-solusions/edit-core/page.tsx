"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import ImageDropzone from "@/components/admin/ImageDropzone";
import {
  CoreGallerySlide,
  NestedSubServiceDraft,
  SectorDetailDraft,
} from "../CoreServiceModal";
import {
  FaArrowDown,
  FaArrowLeft,
  FaArrowUp,
  FaBuilding,
  FaCheckCircle,
  FaCogs,
  FaExclamationTriangle,
  FaExternalLinkAlt,
  FaImages,
  FaPlus,
  FaSave,
  FaTrash,
} from "react-icons/fa";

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

interface CoreEditState {
  id: string;
  isDbBacked: boolean;
  category: "mechanical" | "electrical" | "plumbing";
  code: string;
  slug: string;
  title: string;
  subtitle: string;
  shortDescription: string;
  fullDescription: string;
  icon: string;
  bannerImage: string;
  complianceText: string;
  problems: string[];
  solutions: string[];
  scopeOfWork: string[];
  faqs: Array<{ question: string; answer: string }>;
  sectors: {
    residential: SectorDetailDraft;
    commercial: SectorDetailDraft;
    industrial: SectorDetailDraft;
  };
  gallery: CoreGallerySlide[];
  brandPartnerIds: string[];
  subServices: NestedSubServiceDraft[];
  orderIndex: number;
}

function EditCoreServiceContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = searchParams.get("id");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notification, setNotification] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const [formData, setFormData] = useState<CoreEditState>({
    id: "",
    isDbBacked: false,
    category: "mechanical",
    code: "",
    slug: "",
    title: "",
    subtitle: "",
    shortDescription: "",
    fullDescription: "",
    icon: "FaBolt",
    bannerImage: "",
    complianceText: "BNBC, IEC, IEEE, NEC",
    problems: [],
    solutions: [],
    scopeOfWork: [],
    faqs: [],
    sectors: {
      residential: emptySector("Residential", "MEP"),
      commercial: emptySector("Commercial", "MEP"),
      industrial: emptySector("Industrial", "MEP"),
    },
    gallery: [],
    brandPartnerIds: [],
    subServices: [],
    orderIndex: 0,
  });

  const [newProblemText, setNewProblemText] = useState("");
  const [newSolutionText, setNewSolutionText] = useState("");
  const [newScopeText, setNewScopeText] = useState("");
  const [newFaqQuestion, setNewFaqQuestion] = useState("");
  const [newFaqAnswer, setNewFaqAnswer] = useState("");
  const [newSlideUrl, setNewSlideUrl] = useState("");

  useEffect(() => {
    if (!id) {
      setLoading(false);
      setNotification({ type: "error", message: "Missing Core Service identifier." });
      return;
    }

    const fetchCoreService = async () => {
      try {
        const res = await fetch(`/api/admin/services/${encodeURIComponent(id)}`);
        const data = await res.json();

        if (!res.ok || !data.service) {
          throw new Error(data.error || "Core service not found");
        }

        const s = data.service;
        const secRaw = s.sectors || {};
        const rawGallery =
          Array.isArray(s.gallery) && s.gallery.length > 0
            ? s.gallery
            : Array.isArray(secRaw.gallery)
            ? secRaw.gallery
            : [];

        const normalizedGallery: CoreGallerySlide[] = rawGallery.map((g: any) => ({
          image: g?.image || g?.url || "",
          badge: g?.badge || "",
          title: g?.title || "",
          subtitle: g?.subtitle || g?.description || "",
        }));

        const rawPartners = Array.isArray(s.brandPartnerIds)
          ? s.brandPartnerIds
          : Array.isArray(secRaw.brandPartnerIds)
          ? secRaw.brandPartnerIds
          : [];

        const codeVal = s.code || "";
        const normalizeSector = (key: "residential" | "commercial" | "industrial", label: string): SectorDetailDraft => {
          const item = secRaw?.[key];
          return {
            title: item?.title || `${label} Sectors - ${codeVal || "MEP"}`,
            overview: item?.overview || "",
            features: Array.isArray(item?.features) ? item.features : [],
          };
        };

        setFormData({
          id: s.id || id,
          isDbBacked: Boolean(s.isDbBacked),
          category: (s.category || "mechanical").toLowerCase() as
            | "mechanical"
            | "electrical"
            | "plumbing",
          code: codeVal,
          slug: s.slug || "",
          title: s.title || "",
          subtitle: s.subtitle || "",
          shortDescription: s.shortDescription || "",
          fullDescription: s.fullDescription || "",
          icon: s.icon || "FaBolt",
          bannerImage: s.bannerImage || "",
          complianceText: Array.isArray(s.compliance)
            ? s.compliance.join(", ")
            : "BNBC, IEC, IEEE, NEC",
          problems: Array.isArray(s.problems) ? s.problems : [],
          solutions: Array.isArray(s.solutions) ? s.solutions : [],
          scopeOfWork: Array.isArray(s.scopeOfWork) ? s.scopeOfWork : [],
          faqs: Array.isArray(s.faqs) ? s.faqs : [],
          sectors: {
            residential: normalizeSector("residential", "Residential"),
            commercial: normalizeSector("commercial", "Commercial"),
            industrial: normalizeSector("industrial", "Industrial"),
          },
          gallery: normalizedGallery,
          brandPartnerIds: rawPartners.map((pid: any) => String(pid)).filter(Boolean),
          subServices: Array.isArray(s.subServices) ? s.subServices : [],
          orderIndex: typeof s.orderIndex === "number" ? s.orderIndex : 0,
        });
      } catch (err: any) {
        setNotification({
          type: "error",
          message: err?.message || "Failed to load Core Service details.",
        });
      } finally {
        setLoading(false);
      }
    };

    void fetchCoreService();
  }, [id]);

  // List helpers (Problems / Solutions / Scope)
  const addListItem = (
    field: "problems" | "solutions" | "scopeOfWork",
    val: string,
    clearFn: (v: string) => void
  ) => {
    const trimmed = val.trim();
    if (!trimmed) return;
    setFormData((prev) => ({ ...prev, [field]: [...prev[field], trimmed] }));
    clearFn("");
  };

  const updateListItem = (
    field: "problems" | "solutions" | "scopeOfWork",
    idx: number,
    val: string
  ) => {
    setFormData((prev) => {
      const next = [...prev[field]];
      next[idx] = val;
      return { ...prev, [field]: next };
    });
  };

  const removeListItem = (field: "problems" | "solutions" | "scopeOfWork", idx: number) => {
    setFormData((prev) => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== idx),
    }));
  };

  // Gallery Slide helpers
  const appendGalleryUrls = (urls: string[]) => {
    if (urls.length === 0) return;
    setFormData((prev) => ({
      ...prev,
      bannerImage: prev.bannerImage || urls[0],
      gallery: [
        ...prev.gallery,
        ...urls.map((url, offset) => ({
          image: url,
          badge: "Turnkey Execution • 24/7 Support",
          title: `${prev.title.trim() || prev.code.trim() || "System"} - Installation #${
            prev.gallery.length + offset + 1
          }`,
          subtitle: prev.shortDescription.trim() || prev.fullDescription.trim() || "",
        })),
      ],
    }));
  };

  const moveSlide = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= formData.gallery.length) return;
    setFormData((prev) => {
      const next = [...prev.gallery];
      const temp = next[idx];
      next[idx] = next[target];
      next[target] = temp;
      return { ...prev, gallery: next };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotification(null);

    if (!formData.title.trim() || !formData.code.trim()) {
      setNotification({
        type: "error",
        message: "Service Title and Service Code are required.",
      });
      return;
    }

    const finalProblems = newProblemText.trim()
      ? [...formData.problems, newProblemText.trim()]
      : formData.problems;
    const finalSolutions = newSolutionText.trim()
      ? [...formData.solutions, newSolutionText.trim()]
      : formData.solutions;
    const finalScope = newScopeText.trim()
      ? [...formData.scopeOfWork, newScopeText.trim()]
      : formData.scopeOfWork;
    const finalFaqs =
      newFaqQuestion.trim() && newFaqAnswer.trim()
        ? [
            ...formData.faqs,
            { question: newFaqQuestion.trim(), answer: newFaqAnswer.trim() },
          ]
        : formData.faqs;

    const cleanSlug = (
      formData.slug.trim() ||
      formData.title
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
    ).toLowerCase();

    const cleanedGallery = formData.gallery
      .filter((s) => s.image.trim() || s.title.trim() || s.subtitle.trim() || s.badge.trim())
      .map((s) => ({
        image: s.image.trim() || formData.bannerImage,
        badge: s.badge.trim(),
        title: s.title.trim(),
        subtitle: s.subtitle.trim(),
      }));

    const cleanedSectors = {
      residential: {
        ...formData.sectors.residential,
        features: (formData.sectors.residential.features || []).map((f) => f.trim()).filter(Boolean),
      },
      commercial: {
        ...formData.sectors.commercial,
        features: (formData.sectors.commercial.features || []).map((f) => f.trim()).filter(Boolean),
      },
      industrial: {
        ...formData.sectors.industrial,
        features: (formData.sectors.industrial.features || []).map((f) => f.trim()).filter(Boolean),
      },
      gallery: cleanedGallery,
      brandPartnerIds: formData.brandPartnerIds,
    };

    const payload = {
      id: formData.id || `s-${cleanSlug}-${Date.now()}`,
      slug: cleanSlug,
      code: formData.code.trim().toUpperCase(),
      category: formData.category,
      title: formData.title.trim(),
      subtitle: formData.subtitle.trim(),
      shortDescription: formData.shortDescription.trim(),
      fullDescription: formData.fullDescription.trim() || formData.shortDescription.trim(),
      icon: formData.icon,
      bannerImage: formData.bannerImage,
      gallery: cleanedGallery,
      compliance: formData.complianceText
        .split(",")
        .map((c) => c.trim())
        .filter(Boolean),
      problems: finalProblems.map((p) => p.trim()).filter(Boolean),
      solutions: finalSolutions.map((s) => s.trim()).filter(Boolean),
      scopeOfWork: finalScope.map((s) => s.trim()).filter(Boolean),
      subServices: Array.isArray(formData.subServices) ? formData.subServices : [],
      faqs: finalFaqs.filter((f) => f.question.trim() && f.answer.trim()),
      sectors: cleanedSectors,
      orderIndex: formData.orderIndex,
    };

    setSaving(true);
    try {
      const endpoint = formData.isDbBacked
        ? `/api/admin/services/${formData.id}`
        : `/api/admin/services`;
      const method = formData.isDbBacked ? "PUT" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Failed to save Core Service changes");
      }

      setNotification({
        type: "success",
        message: `Updated "${payload.title}" cleanly in Supabase!`,
      });
      setTimeout(() => {
        router.push(`/admin/manage-solusions?category=${formData.category}`);
      }, 700);
    } catch (err: any) {
      setNotification({
        type: "error",
        message: err?.message || "Failed to save Core Service",
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="w-full pb-20 font-sans space-y-6 animate-pulse">
        <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-800" />
            <div className="space-y-2">
              <div className="h-5 w-48 rounded bg-slate-800" />
              <div className="h-3 w-72 rounded bg-slate-800/70" />
            </div>
          </div>
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-20 rounded-xl bg-slate-800" />
            <div className="h-9 w-28 rounded-xl bg-blue-600/30" />
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-6">
            <div className="h-72 rounded-2xl bg-slate-900 border border-slate-800" />
            <div className="h-64 rounded-2xl bg-slate-900 border border-slate-800" />
          </div>
          <div className="lg:col-span-5 space-y-6">
            <div className="h-80 rounded-2xl bg-slate-900 border border-slate-800" />
            <div className="h-64 rounded-2xl bg-slate-900 border border-slate-800" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full pb-20 font-sans space-y-6">
      {/* Header Bar */}
      <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg">
        <div className="flex items-center gap-3">
          <Link
            href={`/admin/manage-solusions${formData.category ? `?category=${formData.category}` : ""}`}
            className="w-10 h-10 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition-colors border border-slate-700 shrink-0"
            title="Back to Manage Solutions"
          >
            <FaArrowLeft className="text-sm" />
          </Link>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-lg font-bold text-white tracking-tight">
                Edit Core Service
              </h2>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20">
                {formData.code || "CORE"}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Full division configuration: narrative, showcase slider, scope, sectors &amp; partners.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 self-end sm:self-center flex-wrap">
          {formData.slug && (
            <Link
              href={`/services/${formData.category}/${formData.slug}`}
              target="_blank"
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-semibold border border-slate-700 inline-flex items-center gap-1.5 transition-colors"
            >
              <FaExternalLinkAlt className="text-[10px] text-blue-400" />
              <span>Preview</span>
            </Link>
          )}
          <Link
            href={`/admin/manage-solusions${formData.category ? `?category=${formData.category}` : ""}`}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-semibold border border-slate-700 transition-colors"
          >
            Cancel
          </Link>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-lg shadow-blue-600/30 transition-all active:scale-95 disabled:opacity-50"
          >
            <FaSave />
            <span>{saving ? "Saving Changes..." : "Save Changes"}</span>
          </button>
        </div>
      </div>

      {/* Notification Banner */}
      {notification && (
        <div
          className={`p-4 rounded-xl text-xs font-semibold flex items-center gap-2.5 ${
            notification.type === "success"
              ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30"
              : "bg-rose-500/10 text-rose-400 border border-rose-500/30"
          }`}
        >
          {notification.type === "success" ? (
            <FaCheckCircle className="text-sm shrink-0" />
          ) : (
            <FaExclamationTriangle className="text-sm shrink-0" />
          )}
          <span>{notification.message}</span>
        </div>
      )}

      {/* Main 2-Column Layout matching Sub-Service Edit */}
      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT 7 COLS: General Info, Problems/Solutions/Scope, FAQs, Sectors */}
        <div className="lg:col-span-7 space-y-6">
          {/* Card 1: General Information */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-md space-y-4">
            <h3 className="text-sm font-bold text-white border-b border-slate-800 pb-3 flex items-center gap-2">
              <FaCogs className="text-blue-400 text-xs" />
              <span>General Information</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  Pillar Category <span className="text-red-400">*</span>
                </label>
                <select
                  value={formData.category}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      category: e.target.value as "mechanical" | "electrical" | "plumbing",
                    }))
                  }
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500"
                >
                  <option value="mechanical">Mechanical Solutions</option>
                  <option value="electrical">Electrical Solutions</option>
                  <option value="plumbing">Plumbing Solutions</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  Service Code <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.code}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, code: e.target.value.toUpperCase() }))
                  }
                  placeholder="e.g. PDCP or HVAC"
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-blue-400 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  URL Slug <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.slug}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, slug: e.target.value.toLowerCase() }))
                  }
                  placeholder="e.g. pdcp"
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-slate-300 focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  Service Title <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, title: e.target.value }))
                  }
                  placeholder="e.g. Power Distribution & Control Panel"
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  Subtitle / Tagline
                </label>
                <input
                  type="text"
                  value={formData.subtitle}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, subtitle: e.target.value }))
                  }
                  placeholder="e.g. Custom Switchgear & Electrical Panels"
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  Compliance Standards (comma-separated)
                </label>
                <input
                  type="text"
                  value={formData.complianceText}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, complianceText: e.target.value }))
                  }
                  placeholder="BNBC, IEC, IEEE, NEC"
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">Icon</label>
                <select
                  value={formData.icon}
                  onChange={(e) => setFormData((prev) => ({ ...prev, icon: e.target.value }))}
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500"
                >
                  {ICON_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                Short Overview Description
              </label>
              <textarea
                rows={2}
                value={formData.shortDescription}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, shortDescription: e.target.value }))
                }
                placeholder="Concise 2-line summary for overview cards and banner..."
                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500 resize-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                Full Engineering Description
              </label>
              <textarea
                rows={4}
                value={formData.fullDescription}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, fullDescription: e.target.value }))
                }
                placeholder="Comprehensive technical narrative..."
                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500 leading-relaxed"
              />
            </div>
          </div>

          {/* Card 2: Problems & Engineered Solutions */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-md space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-amber-400" />
                <h3 className="text-sm font-bold text-white">
                  Industry Problems &amp; Engineered Solutions
                </h3>
              </div>
              <span className="text-[11px] font-mono text-slate-400">
                {formData.problems.length} Problems / {formData.solutions.length} Solutions
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Problems */}
              <div className="space-y-2.5">
                <label className="block text-xs font-bold text-rose-400 uppercase tracking-wider">
                  Industry Pain Points
                </label>
                <div className="space-y-2">
                  {formData.problems.map((prob, idx) => (
                    <div key={idx} className="flex items-center gap-1.5">
                      <span className="text-rose-400 text-[10px] font-bold">✕</span>
                      <input
                        type="text"
                        value={prob}
                        onChange={(e) => updateListItem("problems", idx, e.target.value)}
                        className="flex-1 px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-rose-400"
                      />
                      <button
                        type="button"
                        onClick={() => removeListItem("problems", idx)}
                        className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-rose-600/20 text-slate-400 hover:text-rose-400 flex items-center justify-center shrink-0"
                        title="Remove item"
                      >
                        <FaTrash className="text-[9px]" />
                      </button>
                    </div>
                  ))}
                </div>
                <div className="flex items-center gap-1.5 pt-1">
                  <input
                    type="text"
                    value={newProblemText}
                    onChange={(e) => setNewProblemText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addListItem("problems", newProblemText, setNewProblemText);
                      }
                    }}
                    placeholder="Add new challenge..."
                    className="flex-1 px-3 py-1.5 bg-slate-950 border border-dashed border-rose-500/40 rounded-lg text-xs text-white focus:outline-none focus:border-rose-400"
                  />
                  <button
                    type="button"
                    onClick={() => addListItem("problems", newProblemText, setNewProblemText)}
                    className="px-3 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500 text-rose-300 hover:text-white text-xs font-bold border border-rose-500/30 shrink-0"
                  >
                    + Add
                  </button>
                </div>
              </div>

              {/* Solutions */}
              <div className="space-y-2.5">
                <label className="block text-xs font-bold text-emerald-400 uppercase tracking-wider">
                  Engineered Solutions
                </label>
                <div className="space-y-2">
                  {formData.solutions.map((sol, idx) => (
                    <div key={idx} className="flex items-center gap-1.5">
                      <span className="text-emerald-400 text-[10px] font-bold">✓</span>
                      <input
                        type="text"
                        value={sol}
                        onChange={(e) => updateListItem("solutions", idx, e.target.value)}
                        className="flex-1 px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-emerald-400"
                      />
                      <button
                        type="button"
                        onClick={() => removeListItem("solutions", idx)}
                        className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-rose-600/20 text-slate-400 hover:text-rose-400 flex items-center justify-center shrink-0"
                        title="Remove item"
                      >
                        <FaTrash className="text-[9px]" />
                      </button>
                    </div>
                  ))}
                </div>
                <div className="flex items-center gap-1.5 pt-1">
                  <input
                    type="text"
                    value={newSolutionText}
                    onChange={(e) => setNewSolutionText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        addListItem("solutions", newSolutionText, setNewSolutionText);
                      }
                    }}
                    placeholder="Add engineered solution..."
                    className="flex-1 px-3 py-1.5 bg-slate-950 border border-dashed border-emerald-500/40 rounded-lg text-xs text-white focus:outline-none focus:border-emerald-400"
                  />
                  <button
                    type="button"
                    onClick={() => addListItem("solutions", newSolutionText, setNewSolutionText)}
                    className="px-3 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500 text-emerald-300 hover:text-white text-xs font-bold border border-emerald-500/30 shrink-0"
                  >
                    + Add
                  </button>
                </div>
              </div>
            </div>

            {/* Detailed Scope of Work */}
            <div className="pt-4 border-t border-slate-800 space-y-2.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-blue-400 uppercase tracking-wider">
                  Detailed Scope of Work Steps
                </label>
                <span className="text-[11px] font-mono text-slate-400">
                  {formData.scopeOfWork.length} steps
                </span>
              </div>
              <div className="space-y-2">
                {formData.scopeOfWork.map((step, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span className="text-[11px] font-mono text-blue-400 w-6">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <input
                      type="text"
                      value={step}
                      onChange={(e) => updateListItem("scopeOfWork", idx, e.target.value)}
                      className="flex-1 px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-blue-500"
                    />
                    <button
                      type="button"
                      onClick={() => removeListItem("scopeOfWork", idx)}
                      className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-rose-600/20 text-slate-400 hover:text-rose-400 flex items-center justify-center shrink-0"
                      title="Remove step"
                    >
                      <FaTrash className="text-[9px]" />
                    </button>
                  </div>
                ))}
              </div>
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="text"
                  value={newScopeText}
                  onChange={(e) => setNewScopeText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addListItem("scopeOfWork", newScopeText, setNewScopeText);
                    }
                  }}
                  placeholder="Add execution scope step..."
                  className="flex-1 px-3 py-2 bg-slate-950 border border-dashed border-blue-500/40 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500"
                />
                <button
                  type="button"
                  onClick={() => addListItem("scopeOfWork", newScopeText, setNewScopeText)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600/20 hover:bg-blue-600 text-blue-400 hover:text-white text-xs font-bold border border-blue-500/30 shrink-0"
                >
                  <FaPlus className="text-[10px]" />
                  <span>Add Step</span>
                </button>
              </div>
            </div>
          </div>

          {/* Card 3: Sector Breakdown (Residential, Commercial, Industrial) */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-md space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
              <FaBuilding className="text-amber-400 text-xs" />
              <h3 className="text-sm font-bold text-white">
                Sector Breakdown (Residential, Commercial, Industrial)
              </h3>
            </div>

            <div className="space-y-4">
              {(["residential", "commercial", "industrial"] as const).map((secKey) => (
                <div
                  key={secKey}
                  className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2.5"
                >
                  <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400 block">
                    {secKey} Sector
                  </span>
                  <input
                    type="text"
                    value={formData.sectors[secKey].title}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        sectors: {
                          ...prev.sectors,
                          [secKey]: { ...prev.sectors[secKey], title: e.target.value },
                        },
                      }))
                    }
                    placeholder={`${secKey} sector title...`}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white focus:outline-none focus:border-amber-400"
                  />
                  <textarea
                    rows={2}
                    value={formData.sectors[secKey].overview}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        sectors: {
                          ...prev.sectors,
                          [secKey]: { ...prev.sectors[secKey], overview: e.target.value },
                        },
                      }))
                    }
                    placeholder={`${secKey} sector engineering overview...`}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-amber-400 resize-none"
                  />
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-400 mb-1">
                      Key Sector Capabilities (1 per line)
                    </label>
                    <textarea
                      rows={3}
                      value={(formData.sectors[secKey].features || []).join("\n")}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          sectors: {
                            ...prev.sectors,
                            [secKey]: {
                              ...prev.sectors[secKey],
                              features: e.target.value.split("\n"),
                            },
                          },
                        }))
                      }
                      placeholder="1 capability per line..."
                      className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs font-mono text-slate-200 focus:outline-none focus:border-amber-400 resize-none"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Card 4: Technical Clarifications & FAQs */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-md space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-blue-400" />
                <h3 className="text-sm font-bold text-white">
                  Technical Clarifications &amp; FAQs
                </h3>
              </div>
              <span className="text-[11px] font-mono text-slate-400">
                {formData.faqs.length} FAQs
              </span>
            </div>

            <div className="space-y-3">
              {formData.faqs.map((faq, idx) => (
                <div
                  key={idx}
                  className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 text-[10px] font-mono font-bold">
                      Q{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setFormData((prev) => ({
                          ...prev,
                          faqs: prev.faqs.filter((_, i) => i !== idx),
                        }))
                      }
                      className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-rose-600/20 text-slate-400 hover:text-rose-400 flex items-center justify-center"
                      title="Delete FAQ"
                    >
                      <FaTrash className="text-[9px]" />
                    </button>
                  </div>
                  <input
                    type="text"
                    value={faq.question}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        faqs: prev.faqs.map((item, i) =>
                          i === idx ? { ...item, question: e.target.value } : item
                        ),
                      }))
                    }
                    placeholder="Question..."
                    className="w-full px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white focus:outline-none focus:border-blue-500"
                  />
                  <textarea
                    rows={2}
                    value={faq.answer}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        faqs: prev.faqs.map((item, i) =>
                          i === idx ? { ...item, answer: e.target.value } : item
                        ),
                      }))
                    }
                    placeholder="Answer..."
                    className="w-full px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-blue-500 resize-none"
                  />
                </div>
              ))}
            </div>

            <div className="pt-2 border-t border-slate-800/80 space-y-2">
              <label className="block text-xs font-bold text-slate-300">
                + Add New Clarification / FAQ
              </label>
              <input
                type="text"
                value={newFaqQuestion}
                onChange={(e) => setNewFaqQuestion(e.target.value)}
                placeholder="Question..."
                className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500"
              />
              <textarea
                rows={2}
                value={newFaqAnswer}
                onChange={(e) => setNewFaqAnswer(e.target.value)}
                placeholder="Answer..."
                className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500 resize-none"
              />
              <button
                type="button"
                onClick={() => {
                  if (!newFaqQuestion.trim() || !newFaqAnswer.trim()) return;
                  setFormData((prev) => ({
                    ...prev,
                    faqs: [
                      ...prev.faqs,
                      { question: newFaqQuestion.trim(), answer: newFaqAnswer.trim() },
                    ],
                  }));
                  setNewFaqQuestion("");
                  setNewFaqAnswer("");
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600/20 hover:bg-blue-600 text-blue-400 hover:text-white text-xs font-bold border border-blue-500/30 transition-all"
              >
                <FaPlus className="text-[10px]" />
                <span>Add FAQ</span>
              </button>
            </div>
          </div>
        </div>

        {/* RIGHT 5 COLS: Showcase Slider & Actions */}
        <div className="lg:col-span-5 space-y-6">
          {/* Showcase Slider Gallery */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-md space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <FaImages className="text-blue-400 text-xs" />
                <span>Showcase Slider Gallery</span>
              </h3>
              <span className="text-[11px] font-mono text-slate-400">
                {formData.gallery.length} slides
              </span>
            </div>

            <ImageDropzone
              multiple
              title="Drag & drop multiple slider images, or click to select"
              onUploaded={appendGalleryUrls}
            />

            <div className="flex gap-2">
              <input
                type="text"
                value={newSlideUrl}
                onChange={(e) => setNewSlideUrl(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    if (newSlideUrl.trim()) {
                      appendGalleryUrls([newSlideUrl.trim()]);
                      setNewSlideUrl("");
                    }
                  }
                }}
                placeholder="Or paste slide URL and click Add..."
                className="flex-1 px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500"
              />
              <button
                type="button"
                onClick={() => {
                  if (!newSlideUrl.trim()) return;
                  appendGalleryUrls([newSlideUrl.trim()]);
                  setNewSlideUrl("");
                }}
                className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700 shrink-0"
              >
                + Add URL
              </button>
            </div>

            {formData.gallery.length > 0 && (
              <div className="space-y-3 max-h-[560px] overflow-y-auto pr-1 pt-1">
                {formData.gallery.map((slide, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl border border-slate-800 bg-slate-950/90 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-800/80">
                      <span className="px-2 py-0.5 rounded bg-blue-500/15 text-blue-400 font-mono font-bold text-[10px]">
                        Slide #{idx + 1}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => moveSlide(idx, -1)}
                          disabled={idx === 0}
                          title="Move Slide Up"
                          className="p-1.5 rounded-lg bg-slate-900 text-slate-400 hover:text-white disabled:opacity-30 border border-slate-800"
                        >
                          <FaArrowUp className="w-2.5 h-2.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveSlide(idx, 1)}
                          disabled={idx === formData.gallery.length - 1}
                          title="Move Slide Down"
                          className="p-1.5 rounded-lg bg-slate-900 text-slate-400 hover:text-white disabled:opacity-30 border border-slate-800"
                        >
                          <FaArrowDown className="w-2.5 h-2.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setFormData((prev) => ({
                              ...prev,
                              gallery: prev.gallery.filter((_, i) => i !== idx),
                            }))
                          }
                          title="Remove Slide"
                          className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 border border-rose-500/20"
                        >
                          <FaTrash className="w-2.5 h-2.5" />
                        </button>
                      </div>
                    </div>

                    <div className="relative h-36 w-full rounded-lg overflow-hidden border border-slate-800 bg-slate-900">
                      {slide.image ? (
                        <Image
                          src={slide.image}
                          alt={slide.title || `Slide ${idx + 1}`}
                          fill
                          unoptimized
                          className="object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-xs text-slate-500">
                          No image
                        </div>
                      )}
                      <div className="absolute inset-x-2 bottom-2 p-2 rounded-lg bg-slate-950/85 backdrop-blur-sm border border-white/10">
                        <span className="inline-block px-1.5 py-0.5 rounded bg-amber-400 text-slate-950 font-black text-[8px] uppercase">
                          {slide.badge || `${formData.code || "MEP"} SYSTEM`}
                        </span>
                        <p className="text-[11px] font-bold text-white line-clamp-1 mt-0.5">
                          {slide.title || `${formData.title || "Service"} Slide #${idx + 1}`}
                        </p>
                      </div>
                    </div>

                    <input
                      type="text"
                      value={slide.image}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          gallery: prev.gallery.map((item, i) =>
                            i === idx ? { ...item, image: e.target.value } : item
                          ),
                        }))
                      }
                      placeholder="Image URL or /uploads/..."
                      className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-[11px] text-white focus:outline-none focus:border-blue-500"
                    />

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={slide.badge}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            gallery: prev.gallery.map((item, i) =>
                              i === idx ? { ...item, badge: e.target.value } : item
                            ),
                          }))
                        }
                        placeholder="Badge Tag (e.g. Verified)"
                        className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-[11px] text-white focus:outline-none focus:border-amber-400"
                      />
                      <input
                        type="text"
                        value={slide.title}
                        onChange={(e) =>
                          setFormData((prev) => ({
                            ...prev,
                            gallery: prev.gallery.map((item, i) =>
                              i === idx ? { ...item, title: e.target.value } : item
                            ),
                          }))
                        }
                        placeholder="Overlay Title"
                        className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-[11px] text-white focus:outline-none focus:border-blue-500"
                      />
                    </div>

                    <textarea
                      rows={2}
                      value={slide.subtitle}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          gallery: prev.gallery.map((item, i) =>
                            i === idx ? { ...item, subtitle: e.target.value } : item
                          ),
                        }))
                      }
                      placeholder="Overlay description text..."
                      className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-[11px] text-slate-200 focus:outline-none focus:border-blue-500 resize-none"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Action Footer Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-md flex items-center justify-between gap-3">
            <Link
              href={`/admin/manage-solusions${formData.category ? `?category=${formData.category}` : ""}`}
              className="text-xs text-slate-400 hover:text-white flex items-center gap-1.5 transition-colors font-medium"
            >
              <FaArrowLeft className="text-[10px]" />
              <span>Cancel &amp; Return</span>
            </Link>

            <button
              type="button"
              onClick={handleSubmit}
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-lg shadow-blue-600/30 transition-all active:scale-95 disabled:opacity-50"
            >
              <FaSave />
              <span>{saving ? "Saving Changes..." : "Save Core Service"}</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default function EditCoreServicePage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-slate-500 text-xs">
          Loading Core Service Editor...
        </div>
      }
    >
      <EditCoreServiceContent />
    </Suspense>
  );
}
