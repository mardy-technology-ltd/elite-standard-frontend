"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import BrandLogosEditor, { prefetchBrandPartners } from "@/components/admin/BrandLogosEditor";
import SubServiceKeyActionsEditor from "@/components/admin/SubServiceKeyActionsEditor";
import ImageDropzone from "@/components/admin/ImageDropzone";
import {
  KeyActionItem,
  DEFAULT_KEY_ACTIONS_SUBTITLE,
  normalizeKeyActions,
  servicesData,
} from "@/lib/mockData";
import {
  FaArrowLeft,
  FaSave,
  FaPlus,
  FaTrash,
  FaCheckCircle,
  FaExclamationTriangle,
} from "react-icons/fa";

interface CoreOption {
  slug: string;
  code: string;
  title: string;
  category: "mechanical" | "electrical" | "plumbing";
  problems: string[];
  solutions: string[];
  faqs: Array<{ question: string; answer: string }>;
  compliance: string[];
}

interface SubServiceEditorScreenProps {
  mode: "create" | "edit";
  id?: string | null;
  parentParam?: string | null;
  categoryParam?: string | null;
}

/**
 * Shared full-page Sub-Service Create/Edit screen ensuring Add Sub-Service and
 * Edit Sub-Service provide the exact same comprehensive workspace.
 */
export default function SubServiceEditorScreen({
  mode,
  id,
  parentParam,
  categoryParam,
}: SubServiceEditorScreenProps) {
  const router = useRouter();
  const isCreate = mode === "create";

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [slugTouched, setSlugTouched] = useState(false);
  const [coreOptions, setCoreOptions] = useState<CoreOption[]>([]);
  const [notification, setNotification] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const initialCat =
    categoryParam === "mechanical" ||
    categoryParam === "electrical" ||
    categoryParam === "plumbing"
      ? categoryParam
      : "mechanical";

  const [formData, setFormData] = useState({
    id: "",
    slug: "",
    code: "",
    title: "",
    subtitle: "",
    category: initialCat,
    shortDescription: "",
    fullDescription: "",
    bannerImage: "",
    sliderImages: [] as string[],
    sliderSlides: [] as { image: string; badge: string; title: string; caption: string }[],
    brandPartnerIds: [] as string[],
    features: [] as string[],
    keyActionsSubtitle: isCreate ? "" : DEFAULT_KEY_ACTIONS_SUBTITLE,
    keyActions: (isCreate
      ? normalizeKeyActions().map((a) => ({ ...a, desc: "", enabled: false }))
      : normalizeKeyActions()) as KeyActionItem[],
    faqs: [] as { question: string; answer: string }[],
    problems: [] as string[],
    solutions: [] as string[],
    compliance: [] as string[],
    assurance: isCreate
      ? {
          enabled: false,
          standards: "",
          warranty: "",
          support: "",
        }
      : {
          enabled: true,
          standards: "BNBC & NFPA Compliant",
          warranty: "OEM Verified Guarantee",
          support: "24/7 Rapid Response",
        },
    parentFlagshipId: "",
    parentFlagshipSlug: parentParam || "",
    parentFlagshipCode: "",
    isEmbedded: false,
  });

  const [newFeatureText, setNewFeatureText] = useState("");
  const [newImageUrl, setNewImageUrl] = useState("");
  const [newFaqQuestion, setNewFaqQuestion] = useState("");
  const [newFaqAnswer, setNewFaqAnswer] = useState("");
  const [newProblemText, setNewProblemText] = useState("");
  const [newSolutionText, setNewSolutionText] = useState("");

  useEffect(() => {
    prefetchBrandPartners();
  }, []);

  useEffect(() => {
    if (isCreate) {
      const loadCoresForCreate = async () => {
        try {
          const res = await fetch("/api/admin/services");
          const data = await res.json().catch(() => ({}));
          const dbRecords: any[] = Array.isArray(data.services) ? data.services : [];
          const deletedSet = new Set(
            (Array.isArray(data.deletedSlugs) ? data.deletedSlugs : []).map((s: string) =>
              String(s).toLowerCase()
            )
          );

          const dbCoreRecords = dbRecords.filter((r) => !r.code?.startsWith("ESL-MEP-"));
          const seenSlugs = new Set<string>();
          const merged: CoreOption[] = [];

          servicesData.forEach((mockCore) => {
            if (deletedSet.has(mockCore.slug.toLowerCase())) return;
            const dbMatch = dbCoreRecords.find(
              (r) =>
                r.slug?.toLowerCase() === mockCore.slug.toLowerCase() ||
                r.code?.toUpperCase() === mockCore.code.toUpperCase()
            );
            const src = dbMatch || mockCore;
            seenSlugs.add(mockCore.slug.toLowerCase());
            merged.push({
              slug: dbMatch?.slug || mockCore.slug,
              code: dbMatch?.code || mockCore.code,
              title: dbMatch?.title || mockCore.title,
              category: ((src.category || "mechanical").toLowerCase() as any),
              problems: Array.isArray(src.problems) ? src.problems : [],
              solutions: Array.isArray(src.solutions) ? src.solutions : [],
              faqs: Array.isArray(src.faqs) ? src.faqs : [],
              compliance: Array.isArray(src.compliance) ? src.compliance : [],
            });
          });

          dbCoreRecords.forEach((dbCustom) => {
            const lowerSlug = String(dbCustom.slug || "").toLowerCase();
            if (!lowerSlug || seenSlugs.has(lowerSlug)) return;
            seenSlugs.add(lowerSlug);
            merged.push({
              slug: dbCustom.slug,
              code: dbCustom.code,
              title: dbCustom.title,
              category: ((dbCustom.category || "electrical").toLowerCase() as any),
              problems: Array.isArray(dbCustom.problems) ? dbCustom.problems : [],
              solutions: Array.isArray(dbCustom.solutions) ? dbCustom.solutions : [],
              faqs: Array.isArray(dbCustom.faqs) ? dbCustom.faqs : [],
              compliance: Array.isArray(dbCustom.compliance) ? dbCustom.compliance : [],
            });
          });

          const pillarRank: Record<string, number> = {
            mechanical: 0,
            electrical: 1,
            plumbing: 2,
          };
          merged.sort(
            (a, b) => (pillarRank[a.category] ?? 99) - (pillarRank[b.category] ?? 99)
          );

          setCoreOptions(merged);

          const chosenParent =
            merged.find((c) => c.slug === parentParam) ||
            merged.find((c) => c.category === initialCat) ||
            merged[0];

          if (chosenParent) {
            setFormData((prev) => ({
              ...prev,
              category: chosenParent.category,
              parentFlagshipSlug: chosenParent.slug,
              parentFlagshipCode: chosenParent.code,
              code: `ESL-MEP-${chosenParent.code}`,
            }));
          }
        } catch {
          setNotification({
            type: "error",
            message: "Failed to load parent Core Services.",
          });
        } finally {
          setLoading(false);
        }
      };

      void loadCoresForCreate();
      return;
    }

    if (!id) {
      setLoading(false);
      setNotification({ type: "error", message: "Missing Sub-Service identifier." });
      return;
    }

    const fetchSubService = async () => {
      try {
        const res = await fetch(`/api/admin/manage-services/sub-service/${id}`);
        const data = await res.json();

        if (res.ok && data.service) {
          const s = data.service;
          const sliderImages =
            Array.isArray(s.sliderImages) && s.sliderImages.length > 0
              ? s.sliderImages
              : s.bannerImage
              ? [s.bannerImage]
              : [];

          const savedSlidesMeta = Array.isArray((s.sectors as any)?.sliderSlides)
            ? (s.sectors as any).sliderSlides
            : Array.isArray(s.sliderSlides)
            ? s.sliderSlides
            : [];

          const hydratedSlides = sliderImages.map((imgUrl: string, idx: number) => {
            const match =
              savedSlidesMeta.find((m: any) => m?.image === imgUrl) ||
              savedSlidesMeta[idx] ||
              {};
            return {
              image: imgUrl,
              badge: match.badge || "",
              title: match.title || "",
              caption: match.caption || "",
            };
          });

          setFormData({
            id: s.id || id,
            slug: s.slug || "",
            code: s.code || "",
            title: s.title || "",
            subtitle: s.subtitle || "",
            category: s.category || "mechanical",
            shortDescription: s.shortDescription || "",
            fullDescription: s.fullDescription || "",
            bannerImage: s.bannerImage || sliderImages[0] || "",
            sliderImages,
            sliderSlides: hydratedSlides,
            brandPartnerIds: Array.isArray((s.sectors as any)?.brandPartnerIds)
              ? (s.sectors as any).brandPartnerIds
              : Array.isArray(s.brandPartnerIds)
              ? s.brandPartnerIds
              : [],
            features: Array.isArray(s.features)
              ? s.features
              : Array.isArray(s.scopeOfWork)
              ? s.scopeOfWork
              : [],
            keyActionsSubtitle:
              (s.sectors as any)?.keyActionsSubtitle ??
              s.keyActionsSubtitle ??
              DEFAULT_KEY_ACTIONS_SUBTITLE,
            keyActions: normalizeKeyActions((s.sectors as any)?.keyActions ?? s.keyActions),
            faqs: Array.isArray(s.faqs) ? s.faqs : [],
            problems: Array.isArray(s.problems) ? s.problems : [],
            solutions: Array.isArray(s.solutions) ? s.solutions : [],
            compliance: Array.isArray(s.compliance) ? s.compliance : [],
            assurance: (s.sectors as any)?.assurance ?? {
              enabled: true,
              standards: "BNBC & NFPA Compliant",
              warranty: "OEM Verified Guarantee",
              support: "24/7 Rapid Response",
            },
            parentFlagshipId: data.parentFlagshipId || s.parentFlagshipId || "",
            parentFlagshipSlug: s.parentFlagshipSlug || parentParam || "",
            parentFlagshipCode: s.parentFlagshipCode || "",
            isEmbedded: Boolean(data.isEmbedded),
          });
        } else {
          setNotification({ type: "error", message: data.error || "Sub-Service not found" });
        }
      } catch (err: any) {
        console.error("Fetch error:", err);
        setNotification({ type: "error", message: "Failed to load sub-service details" });
      } finally {
        setLoading(false);
      }
    };

    void fetchSubService();
  }, [id, parentParam, isCreate, initialCat]);

  const handleParentChange = (nextSlug: string) => {
    const matched = coreOptions.find((c) => c.slug === nextSlug);
    if (!matched) return;
    setFormData((prev) => ({
      ...prev,
      parentFlagshipSlug: matched.slug,
      parentFlagshipCode: matched.code,
      code: `ESL-MEP-${matched.code}`,
    }));
  };

  const handleUploadedGalleryImages = (uploadedUrls: string[]) => {
    if (uploadedUrls.length === 0) return;
    setFormData((prev) => {
      const combined = [...prev.sliderImages, ...uploadedUrls];
      const newSlides = uploadedUrls.map((url) => ({
        image: url,
        badge: "",
        title: "",
        caption: "",
      }));
      return {
        ...prev,
        sliderImages: combined,
        sliderSlides: [...prev.sliderSlides, ...newSlides],
        bannerImage: prev.bannerImage || combined[0],
      };
    });
  };

  const handleAddImageUrl = () => {
    if (!newImageUrl.trim()) return;
    const trimmed = newImageUrl.trim();
    setFormData((prev) => {
      const updated = [...prev.sliderImages, trimmed];
      return {
        ...prev,
        sliderImages: updated,
        sliderSlides: [
          ...prev.sliderSlides,
          { image: trimmed, badge: "", title: "", caption: "" },
        ],
        bannerImage: prev.bannerImage || updated[0],
      };
    });
    setNewImageUrl("");
  };

  const handleRemoveImage = (index: number) => {
    setFormData((prev) => {
      const updated = prev.sliderImages.filter((_, i) => i !== index);
      const updatedSlides = prev.sliderSlides.filter((_, i) => i !== index);
      return {
        ...prev,
        sliderImages: updated,
        sliderSlides: updatedSlides,
        bannerImage:
          prev.bannerImage === prev.sliderImages[index] ? updated[0] || "" : prev.bannerImage,
      };
    });
  };

  const handleSetPrimaryImage = (url: string) => {
    setFormData((prev) => ({
      ...prev,
      bannerImage: url,
    }));
  };

  const handleAddFeature = () => {
    if (!newFeatureText.trim()) return;
    setFormData((prev) => ({
      ...prev,
      features: [...prev.features, newFeatureText.trim()],
    }));
    setNewFeatureText("");
  };

  const handleRemoveFeature = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      features: prev.features.filter((_, i) => i !== index),
    }));
  };

  const handleFeatureChange = (index: number, val: string) => {
    setFormData((prev) => {
      const updated = [...prev.features];
      updated[index] = val;
      return { ...prev, features: updated };
    });
  };

  const handleAddFaq = () => {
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
  };

  const handleRemoveFaq = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      faqs: prev.faqs.filter((_, i) => i !== index),
    }));
  };

  const handleFaqChange = (index: number, field: "question" | "answer", val: string) => {
    setFormData((prev) => {
      const updated = [...prev.faqs];
      updated[index] = { ...updated[index], [field]: val };
      return { ...prev, faqs: updated };
    });
  };

  const handleAddProblem = () => {
    if (!newProblemText.trim()) return;
    setFormData((prev) => ({
      ...prev,
      problems: [...prev.problems, newProblemText.trim()],
    }));
    setNewProblemText("");
  };

  const handleRemoveProblem = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      problems: prev.problems.filter((_, i) => i !== index),
    }));
  };

  const handleProblemChange = (index: number, val: string) => {
    setFormData((prev) => {
      const updated = [...prev.problems];
      updated[index] = val;
      return { ...prev, problems: updated };
    });
  };

  const handleAddSolution = () => {
    if (!newSolutionText.trim()) return;
    setFormData((prev) => ({
      ...prev,
      solutions: [...prev.solutions, newSolutionText.trim()],
    }));
    setNewSolutionText("");
  };

  const handleRemoveSolution = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      solutions: prev.solutions.filter((_, i) => i !== index),
    }));
  };

  const handleSolutionChange = (index: number, val: string) => {
    setFormData((prev) => {
      const updated = [...prev.solutions];
      updated[index] = val;
      return { ...prev, solutions: updated };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotification(null);

    if (!formData.title.trim()) {
      setNotification({ type: "error", message: "Sub-Service Title is required." });
      return;
    }

    if (isCreate && !formData.parentFlagshipSlug) {
      setNotification({ type: "error", message: "Please select a Parent Core Service." });
      return;
    }

    const finalFaqs =
      newFaqQuestion.trim() && newFaqAnswer.trim()
        ? [
            ...formData.faqs,
            { question: newFaqQuestion.trim(), answer: newFaqAnswer.trim() },
          ]
        : formData.faqs;

    const finalFeatures = newFeatureText.trim()
      ? [...formData.features, newFeatureText.trim()]
      : formData.features;

    const finalProblems = newProblemText.trim()
      ? [...formData.problems, newProblemText.trim()]
      : formData.problems;

    const finalSolutions = newSolutionText.trim()
      ? [...formData.solutions, newSolutionText.trim()]
      : formData.solutions;

    const sectorsPayload = {
      assurance: formData.assurance,
      sliderSlides: formData.sliderImages.map((imgUrl, idx) => ({
        image: imgUrl,
        badge: formData.sliderSlides[idx]?.badge || "",
        title: formData.sliderSlides[idx]?.title || "",
        caption: formData.sliderSlides[idx]?.caption || "",
      })),
      brandPartnerIds: formData.brandPartnerIds,
      keyActionsSubtitle: isCreate
        ? formData.keyActionsSubtitle.trim()
        : formData.keyActionsSubtitle.trim() || DEFAULT_KEY_ACTIONS_SUBTITLE,
      keyActions: formData.keyActions,
    };

    setSaving(true);
    try {
      if (isCreate) {
        const cleanSlug = (
          formData.slug.trim() ||
          formData.title
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-+|-+$/g, "")
        ).toLowerCase();

        const effectiveBanner =
          formData.bannerImage ||
          formData.sliderImages[0] ||
          "https://images.unsplash.com/photo-1581092160607-ee22621dd758?q=80&w=1200&auto=format&fit=crop";

        const subServicePayload = {
          id: `ss-${formData.parentFlagshipSlug}-${Date.now()}`,
          slug: cleanSlug,
          title: formData.title.trim(),
          subtitle: formData.subtitle.trim(),
          shortDesc: formData.shortDescription.trim(),
          fullDesc: formData.fullDescription.trim() || formData.shortDescription.trim(),
          features: finalFeatures.map((f) => f.trim()).filter(Boolean),
          image: effectiveBanner,
          sliderImages:
            formData.sliderImages.length > 0 ? formData.sliderImages : [effectiveBanner],
          keyActionsSubtitle: formData.keyActionsSubtitle.trim(),
          keyActions: formData.keyActions,
          problems: finalProblems.map((p) => p.trim()).filter(Boolean),
          solutions: finalSolutions.map((s) => s.trim()).filter(Boolean),
          faqs: finalFaqs.filter((f) => f.question.trim() && f.answer.trim()),
          compliance: formData.compliance,
          brandPartnerIds: formData.brandPartnerIds,
          sectors: sectorsPayload,
        };

        const res = await fetch("/api/admin/manage-services/sub-service", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            parentCoreSlug: formData.parentFlagshipSlug,
            subService: subServicePayload,
          }),
        });

        const resData = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(resData.error || "Failed to create Sub-Service");
        }

        setNotification({
          type: "success",
          message: `Created "${subServicePayload.title}" successfully!`,
        });
        setTimeout(() => {
          const cat = formData.category ? `?category=${formData.category}` : "";
          router.push(`/admin/manage-solusions${cat}`);
        }, 700);
      } else {
        const payload = {
          ...formData,
          faqs: finalFaqs,
          features: finalFeatures,
          problems: finalProblems,
          solutions: finalSolutions,
          sectors: sectorsPayload,
        };

        const res = await fetch(`/api/admin/manage-services/sub-service/${id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

        const resData = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(resData.error || "Failed to save changes");
        }

        setNotification({ type: "success", message: "Sub-Service updated successfully!" });
        setTimeout(() => {
          const cat = formData.category ? `?category=${formData.category}` : "";
          router.push(`/admin/manage-solusions${cat}`);
        }, 800);
      }
    } catch (err: any) {
      setNotification({
        type: "error",
        message: err?.message || "Failed to save changes",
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
            <div className="h-64 rounded-2xl bg-slate-900 border border-slate-800 p-6 space-y-4">
              <div className="h-5 w-40 rounded bg-slate-800" />
              <div className="h-10 w-full rounded-xl bg-slate-950" />
              <div className="h-24 w-full rounded-xl bg-slate-950" />
            </div>
            <div className="h-56 rounded-2xl bg-slate-900 border border-slate-800 p-6 space-y-4">
              <div className="h-5 w-44 rounded bg-slate-800" />
              <div className="grid grid-cols-2 gap-3">
                <div className="h-12 rounded-xl bg-slate-950" />
                <div className="h-12 rounded-xl bg-slate-950" />
              </div>
            </div>
          </div>
          <div className="lg:col-span-5 space-y-6">
            <div className="h-72 rounded-2xl bg-slate-900 border border-slate-800 p-6 space-y-4">
              <div className="h-5 w-36 rounded bg-slate-800" />
              <div className="h-44 w-full rounded-xl bg-slate-950" />
            </div>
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
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-white tracking-tight">
                {isCreate ? "Add Sub-Service" : "Edit Sub-Service"}
              </h2>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20">
                {formData.code || "SUB-SERVICE"}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              {isCreate
                ? "Create a new sub-discipline with technical specifications, key actions, and media."
                : "Updating technical specifications, capabilities, and presentation media."}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 self-end sm:self-center">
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
            <span>
              {saving
                ? isCreate
                  ? "Creating..."
                  : "Saving Changes..."
                : isCreate
                ? "Create Sub-Service"
                : "Save Changes"}
            </span>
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

      {/* Form Grid */}
      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: General Specifications & Scope */}
        <div className="lg:col-span-7 space-y-6">
          {/* Card: Basic Parameters */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-md space-y-4">
            <h3 className="text-sm font-bold text-white border-b border-slate-800 pb-3 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-blue-500" />
              <span>General Information</span>
            </h3>

            {isCreate && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">
                    Discipline Pillar <span className="text-red-400">*</span>
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => {
                      const cat = e.target.value as "mechanical" | "electrical" | "plumbing";
                      const firstInCat = coreOptions.find((c) => c.category === cat);
                      setFormData((prev) => ({
                        ...prev,
                        category: cat,
                        parentFlagshipSlug: firstInCat?.slug || prev.parentFlagshipSlug,
                        parentFlagshipCode: firstInCat?.code || prev.parentFlagshipCode,
                        code: firstInCat ? `ESL-MEP-${firstInCat.code}` : prev.code,
                      }));
                    }}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500 transition-colors"
                  >
                    <option value="mechanical">Mechanical Solutions</option>
                    <option value="electrical">Electrical Solutions</option>
                    <option value="plumbing">Plumbing Solutions</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-300 mb-1.5">
                    Parent Core Service <span className="text-red-400">*</span>
                  </label>
                  <select
                    value={formData.parentFlagshipSlug}
                    onChange={(e) => handleParentChange(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500 transition-colors"
                  >
                    {coreOptions
                      .filter((c) => c.category === formData.category)
                      .map((c) => (
                        <option key={c.slug} value={c.slug}>
                          {c.title} ({c.code})
                        </option>
                      ))}
                  </select>
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                Sub-Service Title <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => {
                  const val = e.target.value;
                  setFormData((prev) => ({
                    ...prev,
                    title: val,
                    slug:
                      isCreate && !slugTouched
                        ? val
                            .toLowerCase()
                            .trim()
                            .replace(/[^a-z0-9]+/g, "-")
                            .replace(/^-+|-+$/g, "")
                        : prev.slug,
                  }));
                }}
                placeholder="e.g. VRF/VRV Multi-Split Systems"
                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500 transition-colors"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">Slug ID</label>
                <input
                  type="text"
                  readOnly={!isCreate}
                  value={formData.slug}
                  onChange={(e) => {
                    if (!isCreate) return;
                    setSlugTouched(true);
                    setFormData((prev) => ({ ...prev, slug: e.target.value.toLowerCase() }));
                  }}
                  placeholder="e.g. vrf-vrv-multi-split"
                  className={`w-full px-3.5 py-2.5 rounded-xl text-xs font-mono border transition-colors ${
                    isCreate
                      ? "bg-slate-950 border-slate-800 text-white focus:outline-none focus:border-blue-500"
                      : "bg-slate-950/60 border-slate-800/80 text-slate-400 cursor-not-allowed"
                  }`}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-1.5">
                  Discipline Code
                </label>
                <input
                  type="text"
                  readOnly
                  value={formData.code}
                  className="w-full px-3.5 py-2.5 bg-slate-950/60 border border-slate-800/80 rounded-xl text-xs font-mono text-blue-400 cursor-not-allowed"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                Subtitle / Tagline
              </label>
              <input
                type="text"
                value={formData.subtitle}
                onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
                placeholder="Brief technical punchline..."
                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500 transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                Short Overview Description
              </label>
              <textarea
                rows={3}
                value={formData.shortDescription}
                onChange={(e) => setFormData({ ...formData, shortDescription: e.target.value })}
                placeholder="Summary description displayed under the title on the big card and page header..."
                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500 transition-colors"
              />
            </div>
          </div>

          {/* Card: Engineering Overview (Technical Blueprint) */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-md space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-cyan-400" />
                <h3 className="text-sm font-bold text-white">Engineering Overview</h3>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                Technical Blueprint
              </span>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              This text is displayed inside the dedicated white card with the gold vertical accent line under the &quot;Engineering Overview&quot; section on the Sub-Service details page.
            </p>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                Technical Blueprint Narrative / Description
              </label>
              <textarea
                rows={4}
                value={formData.fullDescription}
                onChange={(e) => setFormData({ ...formData, fullDescription: e.target.value })}
                placeholder="Detailed technical overview narrative..."
                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-cyan-400 transition-colors leading-relaxed"
              />
            </div>

            {/* Assurance Badges (Standards, Warranty, Support) */}
            <div className="pt-4 border-t border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-300 flex items-center gap-2">
                  <span>Assurance Badges Strip (3 Columns)</span>
                </label>
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-slate-400">
                    {formData.assurance.enabled ? "Enabled" : "Disabled"}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setFormData({
                        ...formData,
                        assurance: {
                          ...formData.assurance,
                          enabled: !formData.assurance.enabled,
                        },
                      })
                    }
                    className={`relative inline-flex h-5 w-10 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                      formData.assurance.enabled ? "bg-cyan-500" : "bg-slate-700"
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow-lg ring-0 transition duration-200 ease-in-out ${
                        formData.assurance.enabled ? "translate-x-5" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>
              </div>

              {formData.assurance.enabled && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                  <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-1.5">
                    <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider block">
                      Standards (1st Badge)
                    </span>
                    <input
                      type="text"
                      value={formData.assurance.standards}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          assurance: { ...formData.assurance, standards: e.target.value },
                        })
                      }
                      placeholder="e.g. BNBC & NFPA Compliant"
                      className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white focus:outline-none focus:border-emerald-400"
                    />
                  </div>

                  <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-1.5">
                    <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider block">
                      Warranty (2nd Badge)
                    </span>
                    <input
                      type="text"
                      value={formData.assurance.warranty}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          assurance: { ...formData.assurance, warranty: e.target.value },
                        })
                      }
                      placeholder="e.g. OEM Verified Guarantee"
                      className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white focus:outline-none focus:border-amber-400"
                    />
                  </div>

                  <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl space-y-1.5">
                    <span className="text-[10px] font-bold text-blue-400 uppercase tracking-wider block">
                      Support (3rd Badge)
                    </span>
                    <input
                      type="text"
                      value={formData.assurance.support}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          assurance: { ...formData.assurance, support: e.target.value },
                        })
                      }
                      placeholder="e.g. 24/7 Rapid Response"
                      className="w-full px-2.5 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white focus:outline-none focus:border-blue-400"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Card: Solutions we cover */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-md space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-amber-400" />
                <span>Solutions we cover</span>
              </h3>
              <span className="text-[11px] font-mono text-slate-400">
                {formData.features.length} items
              </span>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              These items appear as prominent dark chips with gold indicators inside the Sub-Service card.
            </p>

            <div className="space-y-2.5">
              {formData.features.map((feat, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <span className="text-amber-400 font-bold text-xs pl-2">›</span>
                  <input
                    type="text"
                    value={feat}
                    onChange={(e) => handleFeatureChange(idx, e.target.value)}
                    className="flex-1 px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 focus:outline-none focus:border-amber-400 transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveFeature(idx)}
                    className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-rose-600/20 text-slate-400 hover:text-rose-400 flex items-center justify-center transition-colors shrink-0"
                    title="Remove capability"
                  >
                    <FaTrash className="text-[10px]" />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-2 pt-2">
              <input
                type="text"
                value={newFeatureText}
                onChange={(e) => setNewFeatureText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddFeature();
                  }
                }}
                placeholder="Type new capability (e.g. Solar Power Station) and click Add..."
                className="flex-1 px-3.5 py-2 bg-slate-950 border border-dashed border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500 transition-colors"
              />
              <button
                type="button"
                onClick={handleAddFeature}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600/20 hover:bg-blue-600 text-blue-400 hover:text-white text-xs font-bold border border-blue-500/30 transition-all shrink-0"
              >
                <FaPlus className="text-[10px]" />
                <span>Add Item</span>
              </button>
            </div>
          </div>

          {/* Card: Key Actions Section Control */}
          <SubServiceKeyActionsEditor
            subtitle={formData.keyActionsSubtitle}
            onSubtitleChange={(val) =>
              setFormData((prev) => ({ ...prev, keyActionsSubtitle: val }))
            }
            actions={formData.keyActions}
            onActionsChange={(nextActions) =>
              setFormData((prev) => ({ ...prev, keyActions: nextActions }))
            }
          />

          {/* Card: Technical Clarifications & FAQs */}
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

            <p className="text-xs text-slate-400 leading-relaxed">
              These appear in the accordion section (&quot;Technical Clarifications &amp; Project Execution&quot;) on the Sub-Service page.
            </p>

            <div className="space-y-3">
              {formData.faqs.map((faq, idx) => (
                <div
                  key={idx}
                  className="bg-slate-950 border border-slate-800 rounded-xl p-3.5 space-y-2 relative group"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 text-[10px] font-mono font-bold">
                      Q{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveFaq(idx)}
                      className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-rose-600/20 text-slate-400 hover:text-rose-400 flex items-center justify-center transition-colors shrink-0"
                      title="Delete FAQ"
                    >
                      <FaTrash className="text-[9px]" />
                    </button>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 mb-1">
                      Question
                    </label>
                    <input
                      type="text"
                      value={faq.question}
                      onChange={(e) => handleFaqChange(idx, "question", e.target.value)}
                      placeholder="e.g. How long does implementation take?"
                      className="w-full px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white focus:outline-none focus:border-blue-500 transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 mb-1">
                      Answer
                    </label>
                    <textarea
                      rows={2}
                      value={faq.answer}
                      onChange={(e) => handleFaqChange(idx, "answer", e.target.value)}
                      placeholder="e.g. 4 to 12 weeks."
                      className="w-full px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-blue-500 transition-colors"
                    />
                  </div>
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
                placeholder="Question (e.g. What warranty is provided?)..."
                className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500 transition-colors"
              />
              <textarea
                rows={2}
                value={newFaqAnswer}
                onChange={(e) => setNewFaqAnswer(e.target.value)}
                placeholder="Answer (e.g. 5-year comprehensive warranty with 24/7 technical support)..."
                className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500 transition-colors"
              />
              <button
                type="button"
                onClick={handleAddFaq}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600/20 hover:bg-blue-600 text-blue-400 hover:text-white text-xs font-bold border border-blue-500/30 transition-all"
              >
                <FaPlus className="text-[10px]" />
                <span>Add FAQ</span>
              </button>
            </div>
          </div>

          {/* Card: Challenges & Engineered Solutions */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-md space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-amber-400" />
                <h3 className="text-sm font-bold text-white">
                  Challenges &amp; Engineered Solutions
                </h3>
              </div>
              <span className="text-[11px] font-mono text-slate-400">
                {formData.problems.length} Problems / {formData.solutions.length} Solutions
              </span>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              These appear in the 2-column card (&quot;Challenges &amp; Engineered Solutions&quot;) on the Sub-Service page.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-1">
              {/* Client Pain Points */}
              <div className="p-4 rounded-xl bg-rose-500/5 border border-rose-500/20 space-y-3">
                <div className="flex items-center justify-between border-b border-rose-500/20 pb-2">
                  <span className="text-xs font-bold text-rose-400 uppercase tracking-wider flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                    <span>Client Pain Points</span>
                  </span>
                  <span className="text-[10px] font-mono text-rose-400/80">
                    {formData.problems.length} items
                  </span>
                </div>

                <div className="space-y-2">
                  {formData.problems.map((prob, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0 ml-1" />
                      <input
                        type="text"
                        value={prob}
                        onChange={(e) => handleProblemChange(idx, e.target.value)}
                        className="flex-1 px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-rose-400 transition-colors"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveProblem(idx)}
                        className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-rose-600/20 text-slate-400 hover:text-rose-400 flex items-center justify-center transition-colors shrink-0"
                        title="Remove problem"
                      >
                        <FaTrash className="text-[9px]" />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="pt-2 flex items-center gap-2">
                  <input
                    type="text"
                    value={newProblemText}
                    onChange={(e) => setNewProblemText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddProblem();
                      }
                    }}
                    placeholder="New client pain point..."
                    className="flex-1 px-3 py-1.5 bg-slate-950 border border-dashed border-rose-500/40 rounded-lg text-xs text-white focus:outline-none focus:border-rose-400 transition-colors"
                  />
                  <button
                    type="button"
                    onClick={handleAddProblem}
                    className="px-3 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500 text-rose-300 hover:text-white text-xs font-bold border border-rose-500/30 transition-all shrink-0"
                  >
                    + Add
                  </button>
                </div>
              </div>

              {/* Engineered Solutions */}
              <div className="p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/20 space-y-3">
                <div className="flex items-center justify-between border-b border-emerald-500/20 pb-2">
                  <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    <span>Engineered Solutions</span>
                  </span>
                  <span className="text-[10px] font-mono text-emerald-400/80">
                    {formData.solutions.length} items
                  </span>
                </div>

                <div className="space-y-2">
                  {formData.solutions.map((sol, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0 ml-1" />
                      <input
                        type="text"
                        value={sol}
                        onChange={(e) => handleSolutionChange(idx, e.target.value)}
                        className="flex-1 px-3 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-emerald-400 transition-colors"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveSolution(idx)}
                        className="w-7 h-7 rounded-lg bg-slate-800 hover:bg-rose-600/20 text-slate-400 hover:text-rose-400 flex items-center justify-center transition-colors shrink-0"
                        title="Remove solution"
                      >
                        <FaTrash className="text-[9px]" />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="pt-2 flex items-center gap-2">
                  <input
                    type="text"
                    value={newSolutionText}
                    onChange={(e) => setNewSolutionText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddSolution();
                      }
                    }}
                    placeholder="New turnkey engineered solution..."
                    className="flex-1 px-3 py-1.5 bg-slate-950 border border-dashed border-emerald-500/40 rounded-lg text-xs text-white focus:outline-none focus:border-emerald-400 transition-colors"
                  />
                  <button
                    type="button"
                    onClick={handleAddSolution}
                    className="px-3 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500 text-emerald-300 hover:text-white text-xs font-bold border border-emerald-500/30 transition-all shrink-0"
                  >
                    + Add
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Media, Banner Image & Live Preview */}
        <div className="lg:col-span-5 space-y-6">
          {/* Card: Media & Images (Multiple Image Support) */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-md space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                <span>Media &amp; Image Gallery</span>
              </h3>
              <span className="text-[11px] font-mono text-slate-400">
                {formData.sliderImages.length} images
              </span>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <label className="block text-xs font-bold text-slate-300">
                  Upload New Images
                </label>
                {formData.sliderImages.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      if (confirm("Clear all images from gallery?")) {
                        setFormData((prev) => ({
                          ...prev,
                          sliderImages: [],
                          sliderSlides: [],
                          bannerImage: "",
                        }));
                      }
                    }}
                    className="px-2.5 py-1 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-[11px] font-semibold border border-rose-500/20 transition-all"
                  >
                    Clear All Images
                  </button>
                )}
              </div>

              <ImageDropzone
                multiple
                title="Drag & drop multiple images here, or click to select from PC"
                onUploaded={handleUploadedGalleryImages}
              />
            </div>

            {/* Or add Image URL manually */}
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                Or Add Image via URL
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newImageUrl}
                  onChange={(e) => setNewImageUrl(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddImageUrl();
                    }
                  }}
                  placeholder="https://images.unsplash.com/..."
                  className="flex-1 px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500 transition-colors"
                />
                <button
                  type="button"
                  onClick={handleAddImageUrl}
                  className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700 transition-all shrink-0"
                >
                  Add URL
                </button>
              </div>
            </div>

            {/* Thumbnail Gallery Grid */}
            {formData.sliderImages.length > 0 && (
              <div className="space-y-2 pt-2">
                <label className="block text-[11px] font-bold text-slate-400">
                  Uploaded Gallery Images (Click to set primary banner):
                </label>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                  {formData.sliderImages.map((imgUrl, idx) => {
                    const isPrimary = formData.bannerImage === imgUrl;
                    return (
                      <div
                        key={idx}
                        className={`group relative h-20 rounded-xl overflow-hidden border transition-all cursor-pointer ${
                          isPrimary
                            ? "border-blue-500 ring-2 ring-blue-500/40 shadow-lg"
                            : "border-slate-800 hover:border-slate-600"
                        }`}
                        onClick={() => handleSetPrimaryImage(imgUrl)}
                        title={
                          isPrimary ? "Primary Banner Image" : "Click to set as primary banner"
                        }
                      >
                        <Image
                          src={imgUrl}
                          alt={`Thumbnail ${idx + 1}`}
                          fill
                          unoptimized
                          className="object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        {isPrimary && (
                          <span className="absolute top-1 left-1 z-10 px-1.5 py-0.5 rounded text-[8px] font-black uppercase bg-blue-600 text-white shadow">
                            Primary
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRemoveImage(idx);
                          }}
                          className="absolute top-1 right-1 z-10 w-5 h-5 rounded-md bg-black/80 hover:bg-rose-600 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                          title="Delete image"
                        >
                          <FaTrash className="text-[8px]" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Visual Image Box Preview */}
            <div className="space-y-1 pt-2">
              <label className="block text-[11px] font-bold text-slate-400">
                Primary Banner Live Preview:
              </label>
              <div className="relative h-60 w-full rounded-2xl overflow-hidden border border-slate-800 bg-slate-950 shadow-inner group">
                {formData.bannerImage ? (
                  <Image
                    src={formData.bannerImage}
                    alt={formData.title || "Preview"}
                    fill
                    unoptimized
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xs text-slate-500 font-semibold">
                    No image preview available
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Card: Official Brand & Equipment Partners */}
          <BrandLogosEditor
            value={formData.brandPartnerIds}
            onChange={(nextIds) =>
              setFormData((prev) => ({ ...prev, brandPartnerIds: nextIds }))
            }
            title="Select Brand & Equipment Partners"
            description="Tick the partners from your Clients & Partners list to show above the quotation CTA section on this Sub-Service page."
          />

          {/* Action Card: Save & Quick Actions */}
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
              <span>
                {saving
                  ? isCreate
                    ? "Creating..."
                    : "Saving Changes..."
                  : isCreate
                  ? "Create Sub-Service"
                  : "Save Sub-Service"}
              </span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
