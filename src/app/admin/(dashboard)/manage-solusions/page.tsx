"use client";

import React, { useState, useEffect, useMemo, Suspense, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { servicesData } from "@/lib/mockData";
import CoreServiceModal, {
  CoreGallerySlide,
  CoreServiceModalData,
  NestedSubServiceDraft,
} from "./CoreServiceModal";
import SubServiceModal, { SubServiceModalInitial } from "./SubServiceModal";
import {
  FaSnowflake,
  FaBolt,
  FaWater,
  FaChevronDown,
  FaSearch,
  FaFireExtinguisher,
  FaIndustry,
  FaLightbulb,
  FaMicrochip,
  FaShower,
  FaSun,
  FaPlus,
  FaEdit,
  FaTrashAlt,
  FaChevronUp,
  FaThLarge,
  FaList,
  FaSave,
  FaCopy,
  FaCheckCircle,
  FaTimes,
  FaLayerGroup,
  FaExternalLinkAlt,
  FaExclamationTriangle,
  FaDatabase,
  FaFilter,
} from "react-icons/fa";

interface SubServiceCardItem {
  id: string;
  slug: string;
  code: string;
  standaloneDbId?: string;
  category: "mechanical" | "electrical" | "plumbing";
  parentCoreId: string;
  parentCoreSlug: string;
  parentCoreTitle: string;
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
  status: "ACTIVE" | "DRAFT";
  orderIndex: number;
}

interface CoreServiceGroup {
  id: string;
  isDbBacked: boolean;
  isDefaultCore: boolean;
  slug: string;
  code: string;
  title: string;
  subtitle: string;
  shortDescription: string;
  fullDescription: string;
  bannerImage: string;
  gallery?: CoreGallerySlide[];
  iconName: string;
  category: "mechanical" | "electrical" | "plumbing";
  compliance: string[];
  problems: string[];
  solutions: string[];
  scopeOfWork: string[];
  faqs: Array<{ question: string; answer: string }>;
  sectors?: any;
  rawSubServices: NestedSubServiceDraft[];
  orderIndex: number;
}

function renderIconByName(iconName: string, category: string) {
  switch (iconName) {
    case "FaSnowflake":
      return <FaSnowflake className="text-blue-400" />;
    case "FaFireExtinguisher":
      return <FaFireExtinguisher className="text-rose-400" />;
    case "FaIndustry":
      return <FaIndustry className="text-amber-400" />;
    case "FaBolt":
    case "FaMicrochip":
      return <FaBolt className="text-amber-400" />;
    case "FaLightbulb":
      return <FaLightbulb className="text-yellow-400" />;
    case "FaShower":
      return <FaShower className="text-cyan-400" />;
    case "FaWater":
      return <FaWater className="text-cyan-400" />;
    case "FaSun":
      return <FaSun className="text-orange-400" />;
    default:
      if (category === "electrical") return <FaBolt className="text-amber-400" />;
      if (category === "plumbing") return <FaWater className="text-cyan-400" />;
      return <FaSnowflake className="text-blue-400" />;
  }
}

function ActiveToggleSwitch({
  isActive,
  disabled,
  onClick,
}: {
  isActive: boolean;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={isActive}
      disabled={disabled}
      onClick={onClick}
      className={`inline-flex items-center gap-2 px-2.5 py-1 rounded-full border text-[10px] font-extrabold uppercase tracking-wider transition-all cursor-pointer disabled:opacity-50 ${
        isActive
          ? "bg-emerald-500/15 border-emerald-500/35 text-emerald-300 hover:bg-emerald-500/25"
          : "bg-slate-800/80 border-slate-600/60 text-slate-400 hover:text-slate-200 hover:border-slate-500"
      }`}
      title={isActive ? "Active on website — click to Deactivate" : "Inactive (Hidden) — click to Activate"}
    >
      <span
        className={`relative inline-flex h-4 w-7 shrink-0 items-center rounded-full transition-colors duration-200 ${
          isActive ? "bg-emerald-500" : "bg-slate-600"
        }`}
      >
        <span
          className={`inline-block h-3 w-3 transform rounded-full bg-white shadow transition-transform duration-200 ${
            isActive ? "translate-x-3.5" : "translate-x-0.5"
          }`}
        />
      </span>
      <span>{isActive ? "Active" : "Inactive"}</span>
    </button>
  );
}

function TreeTableSkeleton() {
  return (
    <div className="bg-[#0B1221] border border-white/[0.08] rounded-2xl overflow-hidden shadow-xl animate-pulse">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#0d1629] text-slate-400 uppercase tracking-wider text-[10px] font-bold border-b border-white/[0.08]">
            <tr>
              <th className="px-5 py-3.5">Name</th>
              <th className="px-4 py-3.5">Type</th>
              <th className="px-4 py-3.5">Parent</th>
              <th className="px-4 py-3.5">Contains</th>
              <th className="px-4 py-3.5">Status</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.06]">
            {[0, 1, 2].map((gIdx) => (
              <React.Fragment key={gIdx}>
                <tr className="bg-[#0d1629]/60">
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-[#111B2E]" />
                      <div className="space-y-1.5">
                        <div className="h-4 w-48 rounded bg-slate-700/80" />
                        <div className="h-3 w-36 rounded bg-slate-800" />
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5"><div className="h-5 w-20 rounded bg-blue-500/15" /></td>
                  <td className="px-4 py-3.5"><div className="h-4 w-20 rounded bg-slate-800" /></td>
                  <td className="px-4 py-3.5"><div className="h-5 w-24 rounded bg-slate-800" /></td>
                  <td className="px-4 py-3.5"><div className="h-6 w-20 rounded-full bg-emerald-500/15" /></td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex gap-1.5">
                      <div className="h-7 w-16 rounded-lg bg-[#111B2E]" />
                      <div className="h-7 w-16 rounded-lg bg-[#111B2E]" />
                    </div>
                  </td>
                </tr>
                {[0, 1].map((sIdx) => (
                  <tr key={sIdx}>
                    <td className="px-5 py-3 pl-12">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-lg bg-[#111B2E]" />
                        <div className="h-3.5 w-44 rounded bg-slate-800" />
                      </div>
                    </td>
                    <td className="px-4 py-3"><div className="h-4 w-20 rounded bg-slate-800/80" /></td>
                    <td className="px-4 py-3"><div className="h-4 w-12 rounded bg-slate-800/80" /></td>
                    <td className="px-4 py-3"><div className="h-4 w-16 rounded bg-slate-800/80" /></td>
                    <td className="px-4 py-3"><div className="h-6 w-20 rounded-full bg-slate-800/80" /></td>
                    <td className="px-5 py-3 text-right">
                      <div className="inline-flex gap-1.5">
                        <div className="w-7 h-7 rounded-lg bg-[#111B2E]" />
                        <div className="w-7 h-7 rounded-lg bg-[#111B2E]" />
                      </div>
                    </td>
                  </tr>
                ))}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function AccordionSkeletonList() {
  return (
    <div className="space-y-6 animate-pulse">
      {[0, 1].map((accIdx) => (
        <div
          key={accIdx}
          className="bg-[#0B1221] border border-white/[0.08] rounded-2xl overflow-hidden shadow-lg"
        >
          {/* Accordion Header Skeleton */}
          <div className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 bg-[#0d1629] border-b border-white/[0.08]">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-[#111B2E] border border-white/[0.06]" />
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <div className="h-4 w-52 sm:w-64 rounded-md bg-slate-800" />
                  <div className="h-4 w-12 rounded bg-blue-500/15" />
                  <div className="h-4 w-16 rounded bg-emerald-500/15" />
                </div>
                <div className="h-3 w-64 sm:w-80 rounded bg-slate-800/70" />
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="h-7 w-20 rounded-full bg-slate-800" />
              <div className="h-7 w-16 rounded-lg bg-[#111B2E]" />
              <div className="h-7 w-20 rounded-lg bg-[#111B2E]" />
              <div className="h-7 w-20 rounded-lg bg-blue-600/20" />
              <div className="h-7 w-8 rounded-full bg-slate-800" />
            </div>
          </div>

          {/* 2-Column Sub-Service Card Skeletons */}
          <div className="p-4 sm:p-6 bg-[#060B14]/60 grid grid-cols-1 lg:grid-cols-2 gap-5">
            {[0, 1].map((cardIdx) => (
              <div
                key={cardIdx}
                className="bg-[#111B2E] border border-white/[0.08] rounded-2xl p-5 sm:p-6 space-y-4"
              >
                {/* Card Header */}
                <div className="flex items-center justify-between pb-3.5 border-b border-white/[0.06]">
                  <div className="flex items-center gap-2">
                    <div className="h-6 w-20 rounded-md bg-[#0B1221]" />
                    <div className="h-6 w-20 rounded-full bg-emerald-500/15" />
                  </div>
                  <div className="flex items-center gap-1.5">
                    {[0, 1, 2, 3, 4].map((b) => (
                      <div key={b} className="w-7 h-7 rounded-lg bg-[#0B1221]" />
                    ))}
                  </div>
                </div>

                {/* Card Body */}
                <div className="flex gap-4 items-start">
                  <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl bg-slate-800/80 shrink-0" />
                  <div className="flex-1 space-y-2.5 pt-1">
                    <div className="h-4 w-3/4 rounded bg-slate-700/80" />
                    <div className="h-3 w-full rounded bg-slate-800" />
                    <div className="h-3 w-5/6 rounded bg-slate-800" />
                  </div>
                </div>

                {/* 2x2 Key Deliverables Skeleton */}
                <div className="pt-2 border-t border-white/[0.06] space-y-2">
                  <div className="h-2.5 w-32 rounded bg-slate-800" />
                  <div className="grid grid-cols-2 gap-2">
                    {[0, 1, 2, 3].map((s) => (
                      <div key={s} className="h-8 rounded-lg bg-[#0B1221]" />
                    ))}
                  </div>
                </div>

                {/* Card Footer */}
                <div className="pt-3 border-t border-white/[0.06] flex items-center justify-between">
                  <div className="h-3 w-24 rounded bg-amber-500/15" />
                  <div className="h-3 w-16 rounded bg-blue-500/15" />
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function FullPageSolutionsSkeleton() {
  return (
    <div className="min-h-screen bg-[#060B14] text-slate-100 font-sans -m-6 p-6 sm:p-8 space-y-8 animate-pulse">
      {/* Topbar Skeleton */}
      <div className="bg-[#0B1221] border border-white/[0.08] rounded-2xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="h-3 w-48 rounded bg-slate-800" />
          <div className="h-7 w-64 rounded-lg bg-slate-700/80" />
        </div>
        <div className="flex items-center gap-3">
          <div className="h-9 w-60 rounded-xl bg-[#111B2E]" />
          <div className="h-9 w-36 rounded-xl bg-[#111B2E]" />
          <div className="h-9 w-36 rounded-xl bg-blue-600/30" />
        </div>
      </div>

      {/* 4 Pillar Cards Skeleton */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[0, 1, 2, 3].map((idx) => (
          <div key={idx} className="p-4 sm:p-5 rounded-2xl bg-[#0B1221] border border-white/[0.08] space-y-3">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-xl bg-[#111B2E]" />
              <div className="h-5 w-8 rounded-full bg-slate-800" />
            </div>
            <div className="h-4 w-36 rounded bg-slate-700/80" />
            <div className="h-3 w-44 rounded bg-slate-800" />
          </div>
        ))}
      </div>

      {/* Toolbar Skeleton */}
      <div className="bg-[#0B1221] border border-white/[0.08] px-5 py-3.5 rounded-2xl flex items-center justify-between">
        <div className="h-6 w-56 rounded-lg bg-[#111B2E]" />
        <div className="h-8 w-28 rounded-xl bg-[#111B2E]" />
      </div>

      <AccordionSkeletonList />
    </div>
  );
}

function ManageSolutionsDashboard() {
  const [coreServices, setCoreServices] = useState<CoreServiceGroup[]>([]);
  const [subServiceCards, setSubServiceCards] = useState<SubServiceCardItem[]>([]);
  const [disabledSlugs, setDisabledSlugs] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [dbError, setDbError] = useState<string | null>(null);

  const [activePillar, setActivePillar] = useState<"all" | "mechanical" | "electrical" | "plumbing">("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "inactive">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<"table" | "grid">("table");
  const [productsList, setProductsList] = useState<any[]>([]);
  const [collapsedCores, setCollapsedCores] = useState<Record<string, boolean>>({});
  const [hasUnsavedOrder, setHasUnsavedOrder] = useState(false);
  const [savingAction, setSavingAction] = useState(false);
  const [togglingKeys, setTogglingKeys] = useState<Record<string, boolean>>({});
  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);

  // Core Service (PDCP-level) Modal
  const [coreModalOpen, setCoreModalOpen] = useState(false);
  const [editingCoreData, setEditingCoreData] = useState<CoreServiceModalData | null>(null);

  // Delete Confirmation Warning Modal
  const [deleteConfirmTarget, setDeleteConfirmTarget] = useState<
    | { type: "core"; core: CoreServiceGroup; childCount: number; childTitles: string[]; linkedProductsCount: number }
    | { type: "sub"; card: SubServiceCardItem; linkedProductsCount: number }
    | null
  >(null);

  // Sub-Service (card-level) Modal
  const [subModalOpen, setSubModalOpen] = useState(false);
  const [editingSubInitial, setEditingSubInitial] = useState<SubServiceModalInitial | null>(null);
  const [subModalDefaultCat, setSubModalDefaultCat] = useState<"mechanical" | "electrical" | "plumbing">("mechanical");
  const [subModalDefaultParent, setSubModalDefaultParent] = useState<string>("hvac");

  const showToast = (type: "success" | "error", message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  };

  const loadServicesFromDb = useCallback(async (silent = false) => {
    if (!silent) {
      setLoading(true);
    }
    setDbError(null);

    try {
      const [res, prodRes] = await Promise.all([
        fetch("/api/admin/services", { cache: "no-store" }),
        fetch("/api/admin/products", { cache: "no-store" }).catch(() => null),
      ]);
      const data = await res.json();
      if (prodRes && prodRes.ok) {
        const prodData = await prodRes.json().catch(() => ({}));
        if (Array.isArray(prodData.products)) {
          setProductsList(prodData.products);
        }
      }
      const dbRecords: any[] = res.ok && Array.isArray(data.services) ? data.services : [];
      const fetchedDisabled: string[] = res.ok && Array.isArray(data.disabledSlugs) ? data.disabledSlugs : [];
      const fetchedDeleted: string[] = res.ok && Array.isArray(data.deletedSlugs) ? data.deletedSlugs : [];
      const categorySliders: Record<string, CoreGallerySlide[]> =
        res.ok && data.categorySliders && typeof data.categorySliders === "object"
          ? data.categorySliders
          : {};
      const getCleanSliderKey = (slugVal: string) =>
        (slugVal || "").toLowerCase().replace("-systems", "");
      setDisabledSlugs(fetchedDisabled);
      const disabledSet = new Set(fetchedDisabled.map((s) => s.toLowerCase()));
      const deletedSet = new Set(fetchedDeleted.map((s) => s.toLowerCase()));

      if (!res.ok) {
        setDbError(data.error || "Could not connect to database; showing baseline catalog.");
      }

      const defaultSlugs = new Set(servicesData.map((s) => s.slug.toLowerCase()));

      // 1. Separate DB records into Core Services vs standalone Sub-Service rows (ESL-MEP-*)
      const dbCoreRecords = dbRecords.filter((r) => !r.code?.startsWith("ESL-MEP-"));
      const dbStandaloneSubs = dbRecords.filter((r) => r.code?.startsWith("ESL-MEP-"));

      const mergedCores: CoreServiceGroup[] = [];
      const seenCoreSlugs = new Set<string>();

      // Merge default 9 core services with DB overrides (skip deleted ones)
      servicesData.forEach((mockCore, idx) => {
        if (deletedSet.has(mockCore.slug.toLowerCase())) return;
        const dbMatch = dbCoreRecords.find(
          (r) =>
            r.slug?.toLowerCase() === mockCore.slug.toLowerCase() ||
            r.code?.toUpperCase() === mockCore.code.toUpperCase()
        );

        const source = dbMatch || mockCore;
        const cat = (source.category || "mechanical").toLowerCase() as "mechanical" | "electrical" | "plumbing";
        seenCoreSlugs.add(mockCore.slug.toLowerCase());

        const rawSubs: NestedSubServiceDraft[] =
          dbMatch && Array.isArray(dbMatch.subServices)
            ? dbMatch.subServices
            : Array.isArray(mockCore.subServices)
            ? mockCore.subServices.map((ss: any) => ({
                id: ss.id,
                slug: ss.slug,
                title: ss.title,
                shortDesc: ss.shortDesc || "",
                fullDesc: ss.fullDesc || ss.shortDesc || "",
                features: Array.isArray(ss.features) ? ss.features : [],
                image: ss.image || mockCore.bannerImage,
              }))
            : [];

        const coreSlugVal = dbMatch?.slug || mockCore.slug;
        const sliderKey = getCleanSliderKey(coreSlugVal);
        const resolvedGallery =
          Array.isArray(categorySliders[sliderKey]) && categorySliders[sliderKey].length > 0
            ? categorySliders[sliderKey]
            : Array.isArray((source.sectors as any)?.gallery)
            ? (source.sectors as any).gallery
            : undefined;

        mergedCores.push({
          id: dbMatch?.id || mockCore.id,
          isDbBacked: Boolean(dbMatch),
          isDefaultCore: true,
          slug: coreSlugVal,
          code: dbMatch?.code || mockCore.code,
          title: dbMatch?.title || mockCore.title,
          subtitle: dbMatch?.subtitle || mockCore.subtitle,
          shortDescription: dbMatch?.shortDescription || mockCore.shortDescription,
          fullDescription: dbMatch?.fullDescription || mockCore.fullDescription,
          bannerImage: dbMatch?.bannerImage || mockCore.bannerImage,
          gallery: resolvedGallery,
          iconName: dbMatch?.icon || mockCore.icon,
          category: cat,
          compliance: Array.isArray(source.compliance) ? source.compliance : [],
          problems: Array.isArray(source.problems) ? source.problems : [],
          solutions: Array.isArray(source.solutions) ? source.solutions : [],
          scopeOfWork: Array.isArray(source.scopeOfWork) ? source.scopeOfWork : [],
          faqs: Array.isArray(source.faqs) ? source.faqs : [],
          sectors: source.sectors || undefined,
          rawSubServices: rawSubs,
          orderIndex: typeof dbMatch?.orderIndex === "number" ? dbMatch.orderIndex : idx,
        });
      });

      // Add any NEW custom Core Services created in DB (not in default 9)
      dbCoreRecords.forEach((dbCustom, idx) => {
        if (seenCoreSlugs.has((dbCustom.slug || "").toLowerCase())) return;
        const cat = (dbCustom.category || "electrical").toLowerCase() as "mechanical" | "electrical" | "plumbing";
        const rawSubs: NestedSubServiceDraft[] = Array.isArray(dbCustom.subServices)
          ? dbCustom.subServices.map((ss: any, sIdx: number) => ({
              id: ss.id || `ss-${dbCustom.slug}-${sIdx}`,
              slug: ss.slug || `sub-${sIdx}`,
              title: ss.title || "Untitled Sub-Service",
              shortDesc: ss.shortDesc || "",
              fullDesc: ss.fullDesc || "",
              features: Array.isArray(ss.features) ? ss.features : [],
              image: ss.image || dbCustom.bannerImage,
            }))
          : [];

        const customSliderKey = getCleanSliderKey(dbCustom.slug);
        const customResolvedGallery =
          Array.isArray(categorySliders[customSliderKey]) && categorySliders[customSliderKey].length > 0
            ? categorySliders[customSliderKey]
            : Array.isArray((dbCustom.sectors as any)?.gallery)
            ? (dbCustom.sectors as any).gallery
            : undefined;

        mergedCores.push({
          id: dbCustom.id,
          isDbBacked: true,
          isDefaultCore: defaultSlugs.has((dbCustom.slug || "").toLowerCase()),
          slug: dbCustom.slug,
          code: dbCustom.code,
          title: dbCustom.title,
          subtitle: dbCustom.subtitle || "",
          shortDescription: dbCustom.shortDescription || "",
          fullDescription: dbCustom.fullDescription || "",
          bannerImage: dbCustom.bannerImage,
          gallery: customResolvedGallery,
          iconName: dbCustom.icon || "FaBolt",
          category: cat,
          compliance: Array.isArray(dbCustom.compliance) ? dbCustom.compliance : [],
          problems: Array.isArray(dbCustom.problems) ? dbCustom.problems : [],
          solutions: Array.isArray(dbCustom.solutions) ? dbCustom.solutions : [],
          scopeOfWork: Array.isArray(dbCustom.scopeOfWork) ? dbCustom.scopeOfWork : [],
          faqs: Array.isArray(dbCustom.faqs) ? dbCustom.faqs : [],
          sectors: dbCustom.sectors || undefined,
          rawSubServices: rawSubs,
          orderIndex: typeof dbCustom.orderIndex === "number" ? dbCustom.orderIndex : 100 + idx,
        });
      });

      const PILLAR_RANK: Record<string, number> = {
        mechanical: 1,
        electrical: 2,
        plumbing: 3,
      };
      const DIVISION_RANK: Record<string, number> = {
        hvac: 1,
        fdps: 2,
        guds: 3,
        pdcp: 4,
        eels: 5,
        iba: 6,
        wsds: 7,
        wts: 8,
        rhs: 9,
      };

      mergedCores.sort((a, b) => {
        const pillarDiff = (PILLAR_RANK[a.category] ?? 99) - (PILLAR_RANK[b.category] ?? 99);
        if (pillarDiff !== 0) return pillarDiff;

        const divRankA = DIVISION_RANK[a.slug.toLowerCase()] ?? DIVISION_RANK[a.code.toLowerCase()] ?? 100 + a.orderIndex;
        const divRankB = DIVISION_RANK[b.slug.toLowerCase()] ?? DIVISION_RANK[b.code.toLowerCase()] ?? 100 + b.orderIndex;
        if (divRankA !== divRankB) return divRankA - divRankB;

        return a.orderIndex - b.orderIndex;
      });

      // 2. Build Sub-Service Cards from each Core Service + merge any standalone DB overrides
      const cards: SubServiceCardItem[] = [];
      mergedCores.forEach((core) => {
        const seenSubSlugs = new Set<string>();

        core.rawSubServices.forEach((sub, sIdx) => {
          seenSubSlugs.add((sub.slug || "").toLowerCase());
          const standalone = dbStandaloneSubs.find(
            (st) => st.slug?.toLowerCase() === (sub.slug || "").toLowerCase() || st.id === sub.id
          );

          const standaloneSlider =
            standalone &&
            Array.isArray(standalone.subServices) &&
            standalone.subServices.length > 0 &&
            Array.isArray((standalone.subServices[0] as any)?.sliderImages)
              ? (standalone.subServices[0] as any).sliderImages
              : undefined;

          cards.push({
            id: sub.id || `${core.slug}-sub-${sIdx}`,
            slug: sub.slug,
            code: standalone?.code || `${core.code}-0${sIdx + 1}`,
            standaloneDbId: standalone?.id,
            category: core.category,
            parentCoreId: core.id,
            parentCoreSlug: core.slug,
            parentCoreTitle: core.title,
            title: standalone?.title || sub.title,
            subtitle: standalone?.subtitle || sub.subtitle || "",
            shortDescription: standalone?.shortDescription || sub.shortDesc || "",
            fullDescription: standalone?.fullDescription || sub.fullDesc || "",
            features:
              Array.isArray(standalone?.scopeOfWork) && standalone.scopeOfWork.length > 0
                ? standalone.scopeOfWork
                : Array.isArray(sub.features)
                ? sub.features
                : [],
            bannerImage: standalone?.bannerImage || sub.image || core.bannerImage,
            sliderImages:
              standaloneSlider ||
              (Array.isArray(sub.sliderImages) && sub.sliderImages.length > 0
                ? sub.sliderImages
                : undefined),
            problems:
              Array.isArray(standalone?.problems) && standalone.problems.length > 0
                ? standalone.problems
                : Array.isArray(sub.problems) && sub.problems.length > 0
                ? sub.problems
                : core.problems,
            solutions:
              Array.isArray(standalone?.solutions) && standalone.solutions.length > 0
                ? standalone.solutions
                : Array.isArray(sub.solutions) && sub.solutions.length > 0
                ? sub.solutions
                : core.solutions,
            faqs:
              Array.isArray(standalone?.faqs) && standalone.faqs.length > 0
                ? standalone.faqs
                : Array.isArray(sub.faqs) && sub.faqs.length > 0
                ? sub.faqs
                : core.faqs,
            compliance:
              Array.isArray(standalone?.compliance) && standalone.compliance.length > 0
                ? standalone.compliance
                : Array.isArray(sub.compliance) && sub.compliance.length > 0
                ? sub.compliance
                : core.compliance,
            status:
              disabledSet.has((sub.slug || "").toLowerCase()) || (sub as any).status === "DRAFT"
                ? "DRAFT"
                : "ACTIVE",
            orderIndex: sIdx,
          });
        });

        // Also include standalone DB sub-services created earlier with ESL-MEP-<CORECODE>-*
        dbStandaloneSubs.forEach((st) => {
          const belongsToCore =
            st.code?.toUpperCase().startsWith(`ESL-MEP-${core.code.toUpperCase()}-`) ||
            st.code?.toUpperCase() === `ESL-MEP-${core.code.toUpperCase()}`;

          if (belongsToCore && !seenSubSlugs.has((st.slug || "").toLowerCase())) {
            seenSubSlugs.add((st.slug || "").toLowerCase());
            cards.push({
              id: st.id,
              slug: st.slug,
              code: st.code,
              standaloneDbId: st.id,
              category: core.category,
              parentCoreId: core.id,
              parentCoreSlug: core.slug,
              parentCoreTitle: core.title,
              title: st.title,
              subtitle: st.subtitle || "",
              shortDescription: st.shortDescription || "",
              fullDescription: st.fullDescription || "",
              features: Array.isArray(st.scopeOfWork) ? st.scopeOfWork : [],
              bannerImage: st.bannerImage || core.bannerImage,
              sliderImages:
                Array.isArray(st.subServices) &&
                st.subServices.length > 0 &&
                Array.isArray((st.subServices[0] as any)?.sliderImages)
                  ? (st.subServices[0] as any).sliderImages
                  : undefined,
              problems: Array.isArray(st.problems) ? st.problems : core.problems,
              solutions: Array.isArray(st.solutions) ? st.solutions : core.solutions,
              faqs: Array.isArray(st.faqs) ? st.faqs : core.faqs,
              compliance: Array.isArray(st.compliance) && st.compliance.length > 0 ? st.compliance : core.compliance,
              status: disabledSet.has((st.slug || "").toLowerCase()) ? "DRAFT" : "ACTIVE",
              orderIndex: cards.length,
            });
          }
        });
      });

      setCoreServices(mergedCores);
      setSubServiceCards(cards);
    } catch (err: any) {
      console.error("Failed to fetch services:", err);
      setDbError(err.message || "Error loading services from database");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadServicesFromDb();
  }, [loadServicesFromDb]);

  // Helper: ensure Core Service exists in DB before updating its subServices
  const persistCoreSubServices = async (core: CoreServiceGroup, updatedSubs: NestedSubServiceDraft[]) => {
    const payload = {
      id: core.id,
      slug: core.slug,
      code: core.code,
      category: core.category,
      title: core.title,
      subtitle: core.subtitle,
      shortDescription: core.shortDescription,
      fullDescription: core.fullDescription,
      icon: core.iconName,
      bannerImage: core.bannerImage,
      gallery: core.gallery,
      compliance: core.compliance,
      problems: core.problems,
      solutions: core.solutions,
      scopeOfWork: core.scopeOfWork,
      subServices: updatedSubs,
      faqs: core.faqs,
      sectors: core.sectors || null,
      orderIndex: core.orderIndex,
    };

    const url = core.isDbBacked ? `/api/admin/services/${core.id}` : `/api/admin/services`;
    const method = core.isDbBacked ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const resData = await res.json();
    if (!res.ok) {
      throw new Error(resData.error || "Failed to persist sub-services to database");
    }
    return resData.service;
  };

  // Counts for top 4 pillar summary tabs
  const coreCounts = useMemo(() => {
    return {
      all: coreServices.length,
      mechanical: coreServices.filter((c) => c.category === "mechanical").length,
      electrical: coreServices.filter((c) => c.category === "electrical").length,
      plumbing: coreServices.filter((c) => c.category === "plumbing").length,
    };
  }, [coreServices]);

  const counts = useMemo(() => {
    return {
      all: subServiceCards.length,
      mechanical: subServiceCards.filter((s) => s.category === "mechanical").length,
      electrical: subServiceCards.filter((s) => s.category === "electrical").length,
      plumbing: subServiceCards.filter((s) => s.category === "plumbing").length,
    };
  }, [subServiceCards]);

  const getCoreLinkedProductsCount = useCallback(
    (core: { category: string; slug: string; code: string; title: string }) => {
      const slugKey = core.slug.toLowerCase();
      const codeKey = core.code.toLowerCase();
      const titleKey = core.title.toLowerCase();
      return productsList.filter((p) => {
        const href = String(p.href || "").toLowerCase();
        if (href.includes(`/${slugKey}`)) return true;
        const specs = Array.isArray(p.specs) ? p.specs : [];
        const subSpec = specs.find(
          (s: any) =>
            s?.label === "Sub-Category" || s?.label === "Sub Category" || s?.label === "Equipment Type"
        );
        const subVal = String(subSpec?.value || "").toLowerCase();
        return (
          String(p.category || "").toLowerCase() === core.category &&
          (subVal.includes(codeKey) || subVal.includes(titleKey))
        );
      }).length;
    },
    [productsList]
  );

  const getSubLinkedProductsCount = useCallback(
    (sol: { slug: string; title: string }) => {
      const slugKey = sol.slug.toLowerCase();
      const titleKey = sol.title.toLowerCase();
      return productsList.filter((p) => {
        const href = String(p.href || "").toLowerCase();
        if (slugKey && href.includes(slugKey)) return true;
        const specs = Array.isArray(p.specs) ? p.specs : [];
        const subSpec = specs.find(
          (s: any) =>
            s?.label === "Sub-Category" || s?.label === "Sub Category" || s?.label === "Equipment Type"
        );
        const subVal = String(subSpec?.value || "").toLowerCase();
        return Boolean(titleKey && subVal.includes(titleKey));
      }).length;
    },
    [productsList]
  );

  // Filter cards
  const filteredCards = useMemo(() => {
    return subServiceCards.filter((sol) => {
      if (activePillar !== "all" && sol.category !== activePillar) return false;
      if (statusFilter === "active" && sol.status !== "ACTIVE") return false;
      if (statusFilter === "inactive" && sol.status !== "DRAFT") return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        sol.title.toLowerCase().includes(q) ||
        sol.code.toLowerCase().includes(q) ||
        (sol.shortDescription || "").toLowerCase().includes(q) ||
        sol.features.some((f) => f.toLowerCase().includes(q))
      );
    });
  }, [subServiceCards, activePillar, statusFilter, searchQuery]);

  // Visible Core Services grouped with their cards
  const visibleCoreGroups = useMemo(() => {
    return coreServices
      .filter((core) => activePillar === "all" || core.category === activePillar)
      .map((core) => {
        const isCoreActive = !disabledSlugs.includes(core.slug.toLowerCase());
        const items = filteredCards
          .filter((c) => c.parentCoreSlug === core.slug)
          .sort((a, b) => a.orderIndex - b.orderIndex);
        const totalSubCount = subServiceCards.filter((c) => c.parentCoreSlug === core.slug).length;
        return {
          ...core,
          isCoreActive,
          totalSubCount,
          items,
        };
      })
      .filter((core) => {
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const coreMatches =
            core.title.toLowerCase().includes(q) ||
            core.code.toLowerCase().includes(q) ||
            (core.subtitle || "").toLowerCase().includes(q);
          if (!coreMatches && core.items.length === 0) return false;
        }
        if (statusFilter === "active" && !core.isCoreActive && core.items.length === 0) return false;
        if (statusFilter === "inactive" && core.isCoreActive && core.items.length === 0) return false;
        return true;
      });
  }, [coreServices, subServiceCards, filteredCards, disabledSlugs, activePillar, statusFilter, searchQuery]);

  // Open Core Service Modal (Add New or Edit Existing PDCP-level Core Service)
  const openCreateCoreModal = () => {
    setEditingCoreData(null);
    setCoreModalOpen(true);
  };

  const openEditCoreModal = (core: CoreServiceGroup) => {
    setEditingCoreData({
      id: core.id,
      isDbBacked: core.isDbBacked,
      category: core.category,
      code: core.code,
      slug: core.slug,
      title: core.title,
      subtitle: core.subtitle,
      shortDescription: core.shortDescription,
      fullDescription: core.fullDescription,
      icon: core.iconName,
      bannerImage: core.bannerImage,
      gallery: core.gallery,
      compliance: core.compliance,
      problems: core.problems,
      solutions: core.solutions,
      scopeOfWork: core.scopeOfWork,
      subServices: core.rawSubServices,
      faqs: core.faqs,
      sectors: core.sectors,
    });
    setCoreModalOpen(true);
  };

  const handleDeleteCoreService = (core: CoreServiceGroup) => {
    const children = subServiceCards.filter((c) => c.parentCoreSlug === core.slug);
    setDeleteConfirmTarget({
      type: "core",
      core,
      childCount: children.length,
      childTitles: children.map((c) => c.title),
      linkedProductsCount: getCoreLinkedProductsCount(core),
    });
  };

  const executeConfirmedDelete = async () => {
    if (!deleteConfirmTarget) return;

    setSavingAction(true);
    try {
      if (deleteConfirmTarget.type === "core") {
        const { core } = deleteConfirmTarget;
        if (core.isDbBacked) {
          const res = await fetch(`/api/admin/services/${core.id}`, { method: "DELETE" });
          if (!res.ok) {
            const d = await res.json();
            throw new Error(d.error || "Failed to delete Core Service");
          }
        }

        // Also mark slug as deleted so baseline mockCore (like hvac) doesn't reappear
        await fetch("/api/admin/services", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ deleteSlug: core.slug }),
        });

        setCoreServices((prev) => prev.filter((c) => c.id !== core.id && c.slug !== core.slug));
        setSubServiceCards((prev) => prev.filter((s) => s.parentCoreSlug !== core.slug));
        setDeleteConfirmTarget(null);
        showToast("success", `Deleted Core Service "${core.title}" and its nested visibility.`);
      } else {
        const { card } = deleteConfirmTarget;
        const targetCore = coreServices.find((c) => c.slug === card.parentCoreSlug);

        if (card.standaloneDbId) {
          await fetch(`/api/admin/services/${card.standaloneDbId}`, { method: "DELETE" });
        }
        if (targetCore) {
          const filteredSubs = targetCore.rawSubServices.filter(
            (s) => s.id !== card.id && s.slug !== card.slug
          );
          await persistCoreSubServices(targetCore, filteredSubs);
          setCoreServices((prev) =>
            prev.map((c) =>
              c.slug === targetCore.slug
                ? { ...c, isDbBacked: true, rawSubServices: filteredSubs }
                : c
            )
          );
        }

        setSubServiceCards((prev) =>
          prev.filter(
            (s) =>
              !(
                s.parentCoreSlug === card.parentCoreSlug &&
                (s.id === card.id || s.slug === card.slug)
              )
          )
        );
        setDeleteConfirmTarget(null);
        showToast("success", `Deleted "${card.title}" from database.`);
      }
    } catch (err: any) {
      showToast("error", err.message);
    } finally {
      setSavingAction(false);
    }
  };

  // Sub-Service Modal handlers
  const openAddSubModal = (coreSlug?: string) => {
    const defaultCore =
      coreServices.find((c) => c.slug === coreSlug) ||
      coreServices.find((c) => activePillar === "all" || c.category === activePillar) ||
      coreServices[0];

    setEditingSubInitial(null);
    setSubModalDefaultCat(defaultCore?.category || "mechanical");
    setSubModalDefaultParent(defaultCore?.slug || "hvac");
    setSubModalOpen(true);
  };

  const handleSaveSubFromModal = async ({
    parentCoreSlug,
    subService,
    standaloneDbId,
    isEdit,
    originalId,
    originalSlug,
  }: {
    parentCoreSlug: string;
    subService: NestedSubServiceDraft;
    standaloneDbId?: string;
    isEdit: boolean;
    originalId?: string;
    originalSlug?: string;
  }) => {
    const targetCore = coreServices.find((c) => c.slug === parentCoreSlug);
    if (!targetCore) {
      throw new Error("Please select a valid Parent Core Service.");
    }

    let nextSubs: NestedSubServiceDraft[];
    if (isEdit) {
      const existsInParent = targetCore.rawSubServices.some(
        (s) => s.id === originalId || s.slug === originalSlug
      );
      nextSubs = existsInParent
        ? targetCore.rawSubServices.map((s) =>
            s.id === originalId || s.slug === originalSlug ? { ...s, ...subService } : s
          )
        : [...targetCore.rawSubServices, subService];
    } else {
      nextSubs = [...targetCore.rawSubServices, subService];
    }

    setSavingAction(true);
    try {
      await persistCoreSubServices(targetCore, nextSubs);

      if (standaloneDbId) {
        await fetch(`/api/admin/manage-services/sub-service/${standaloneDbId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: subService.title,
            subtitle: subService.subtitle,
            shortDescription: subService.shortDesc,
            fullDescription: subService.fullDesc,
            bannerImage: subService.image,
            sliderImages: subService.sliderImages,
            features: subService.features,
            problems: subService.problems,
            solutions: subService.solutions,
            faqs: subService.faqs,
            sectors: subService.sectors,
            parentFlagshipSlug: targetCore.slug,
          }),
        });
      }

      setSubModalOpen(false);
      setEditingSubInitial(null);
      showToast(
        "success",
        isEdit
          ? `Updated "${subService.title}" in Supabase!`
          : `Added "${subService.title}" under ${targetCore.code} in Supabase!`
      );
      await loadServicesFromDb(true);
    } finally {
      setSavingAction(false);
    }
  };

  const handleDuplicateSubCard = async (card: SubServiceCardItem) => {
    const targetCore = coreServices.find((c) => c.slug === card.parentCoreSlug);
    if (!targetCore) return;

    const dupSlug = `${card.slug}-copy-${Date.now().toString().slice(-4)}`;
    const dupSub: NestedSubServiceDraft = {
      id: `ss-${dupSlug}`,
      slug: dupSlug,
      title: `${card.title} (Copy)`,
      shortDesc: card.shortDescription || "",
      fullDesc: card.fullDescription || "",
      features: [...card.features],
      image: card.bannerImage,
    };

    setSavingAction(true);
    try {
      await persistCoreSubServices(targetCore, [...targetCore.rawSubServices, dupSub]);
      showToast("success", `Duplicated "${card.title}" and saved to database.`);
      await loadServicesFromDb(true);
    } catch (err: any) {
      showToast("error", err.message);
    } finally {
      setSavingAction(false);
    }
  };

  const handleDeleteSubCard = (card: SubServiceCardItem) => {
    setDeleteConfirmTarget({
      type: "sub",
      card,
      linkedProductsCount: getSubLinkedProductsCount(card),
    });
  };

  const moveSubCard = (cardId: string, direction: "up" | "down") => {
    setSubServiceCards((prev) => {
      const target = prev.find((c) => c.id === cardId);
      if (!target) return prev;
      const siblings = prev
        .filter((c) => c.parentCoreSlug === target.parentCoreSlug)
        .sort((a, b) => a.orderIndex - b.orderIndex);

      const idx = siblings.findIndex((c) => c.id === cardId);
      const swapIdx = direction === "up" ? idx - 1 : idx + 1;
      if (swapIdx < 0 || swapIdx >= siblings.length) return prev;

      const swapTarget = siblings[swapIdx];
      setHasUnsavedOrder(true);
      return prev.map((item) => {
        if (item.id === target.id) return { ...item, orderIndex: swapTarget.orderIndex };
        if (item.id === swapTarget.id) return { ...item, orderIndex: target.orderIndex };
        return item;
      });
    });
  };

  const handleSaveOrder = async () => {
    setSavingAction(true);
    try {
      // Persist new sub-service ordering inside each modified Core Service in DB
      for (const core of coreServices) {
        const orderedCards = subServiceCards
          .filter((c) => c.parentCoreSlug === core.slug)
          .sort((a, b) => a.orderIndex - b.orderIndex);

        if (orderedCards.length > 0) {
          const orderedRaw: NestedSubServiceDraft[] = orderedCards.map((c) => {
            const existingRaw =
              core.rawSubServices.find((r) => r.id === c.id || r.slug === c.slug) || {};
            return {
              ...existingRaw,
              id: c.id,
              slug: c.slug,
              title: c.title,
              shortDesc: c.shortDescription || "",
              fullDesc: c.fullDescription || "",
              features: c.features,
              image: c.bannerImage,
            };
          });
          if (core.isDbBacked) {
            await persistCoreSubServices(core, orderedRaw);
          }
        }
      }

      const standaloneUpdates = subServiceCards
        .filter((c) => c.standaloneDbId)
        .map((c) => ({ id: c.standaloneDbId!, orderIndex: c.orderIndex }));

      if (standaloneUpdates.length > 0) {
        await fetch("/api/admin/services", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ updates: standaloneUpdates }),
        });
      }

      setHasUnsavedOrder(false);
      showToast("success", "Solution sequence saved to Supabase PostgreSQL!");
    } catch (err: any) {
      showToast("error", err.message);
    } finally {
      setSavingAction(false);
    }
  };

  const handleToggleActive = async (
    slug: string,
    currentActive: boolean,
    label: string,
    toggleKey: string
  ) => {
    const nextActive = !currentActive;
    setTogglingKeys((prev) => ({ ...prev, [toggleKey]: true }));
    try {
      const res = await fetch("/api/admin/services", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ toggleSlug: slug, isActive: nextActive }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to update active status");
      }
      if (Array.isArray(data.disabledSlugs)) {
        setDisabledSlugs(data.disabledSlugs);
      }
      setSubServiceCards((prev) =>
        prev.map((c) =>
          c.slug.toLowerCase() === slug.toLowerCase()
            ? { ...c, status: nextActive ? "ACTIVE" : "DRAFT" }
            : c
        )
      );
      showToast(
        "success",
        `"${label}" is now ${nextActive ? "ACTIVE (Visible on Website)" : "INACTIVE (Hidden from Website)"}.`
      );
    } catch (err: any) {
      showToast("error", err.message);
    } finally {
      setTogglingKeys((prev) => {
        const next = { ...prev };
        delete next[toggleKey];
        return next;
      });
    }
  };

  return (
    <div className="min-h-screen bg-[#060B14] text-slate-100 font-sans -m-6 p-6 sm:p-8 space-y-8">
      {/* ============================================================== */}
      {/* 1. STICKY TOPBAR / BREADCRUMB & QUICK ACTIONS */}
      {/* ============================================================== */}
      <div className="bg-[#0B1221] border border-white/[0.08] rounded-2xl p-4 sm:p-5 shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-4 sticky top-4 z-30 backdrop-blur-md">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2 text-xs text-slate-400 font-medium">
            <Link href="/admin" className="hover:text-white transition-colors">
              Admin
            </Link>
            <span>/</span>
            <span className="text-blue-400 font-semibold">Manage Solutions</span>
            <span>/</span>
            <span className="text-slate-200 capitalize">{activePillar} Pillar</span>
          </div>

          <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2.5">
            <span>MEP Enterprise CMS</span>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
              <FaDatabase className="text-[9px]" />
              <span>LIVE DB</span>
            </span>
          </h1>
        </div>

        {/* Search & Quick Action Buttons */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] sm:min-w-[260px]">
            <FaSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-xs" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter by title, code or specs..."
              className="w-full bg-[#111B2E] border border-white/[0.08] focus:border-blue-500/80 rounded-xl pl-9 pr-8 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-blue-500 transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white text-xs"
              >
                <FaTimes />
              </button>
            )}
          </div>

          {/* Add Core Service (PDCP-level) */}
          <button
            type="button"
            onClick={openCreateCoreModal}
            className="px-3.5 py-2 rounded-xl bg-[#111B2E] hover:bg-[#182642] text-amber-300 hover:text-amber-200 text-xs font-extrabold border border-amber-500/30 transition-all flex items-center gap-1.5 active:scale-95 shadow-sm"
          >
            <FaPlus className="text-[10px]" />
            <span>Add Core Service</span>
          </button>

          {/* Add Sub-Service */}
          <button
            type="button"
            onClick={() => openAddSubModal()}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-extrabold transition-all flex items-center gap-2 shadow-lg shadow-blue-600/30 active:scale-95"
          >
            <FaPlus className="text-[11px]" />
            <span>Add Sub-Service</span>
          </button>
        </div>
      </div>

      {/* Notifications */}
      {dbError && (
        <div className="bg-amber-500/15 border border-amber-500/30 text-amber-300 px-4 py-3 rounded-xl text-xs font-semibold flex items-center gap-2">
          <FaExclamationTriangle className="shrink-0" />
          <span>{dbError}</span>
        </div>
      )}

      {toast && (
        <div
          className={`px-4 py-3 rounded-xl text-xs font-semibold flex items-center justify-between shadow-lg ${
            toast.type === "success"
              ? "bg-emerald-500/20 border border-emerald-500/40 text-emerald-300"
              : "bg-rose-500/20 border border-rose-500/40 text-rose-300"
          }`}
        >
          <div className="flex items-center gap-2">
            <FaCheckCircle className="text-sm" />
            <span>{toast.message}</span>
          </div>
          <button onClick={() => setToast(null)} className="hover:text-white">
            <FaTimes />
          </button>
        </div>
      )}

      {/* ============================================================== */}
      {/* 2. DISCIPLINE PILLAR FILTER CARDS (4-Column Top Grid) */}
      {/* ============================================================== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => setActivePillar("all")}
          className={`p-4 sm:p-5 rounded-2xl border text-left transition-all duration-200 relative overflow-hidden group ${
            activePillar === "all"
              ? "bg-[#111B2E] border-blue-500 shadow-xl shadow-blue-500/10 ring-1 ring-blue-500/50"
              : "bg-[#0B1221] border-white/[0.08] hover:border-slate-700 hover:bg-[#0f192e]"
          }`}
        >
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/15 text-blue-400 flex items-center justify-center text-lg border border-blue-500/25">
              <FaLayerGroup />
            </div>
            <span
              title="Total Core Services"
              className="font-mono text-xs font-bold px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30"
            >
              {loading ? <span className="inline-block h-3 w-4 rounded bg-blue-400/40 animate-pulse align-middle" /> : coreCounts.all}
            </span>
          </div>
          <h3 className="font-heading text-sm font-bold text-white group-hover:text-blue-400 transition-colors">
            All MEP Solutions
          </h3>
          <p className="text-[11px] text-slate-400 mt-0.5">
            {loading ? "Syncing core services..." : `${coreCounts.all} Core Services • ${counts.all} Sub-Services`}
          </p>
          {activePillar === "all" && (
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 via-amber-400 to-cyan-400" />
          )}
        </button>

        <button
          type="button"
          onClick={() => setActivePillar("mechanical")}
          className={`p-4 sm:p-5 rounded-2xl border text-left transition-all duration-200 relative overflow-hidden group ${
            activePillar === "mechanical"
              ? "bg-[#111B2E] border-blue-500 shadow-xl shadow-blue-500/10 ring-1 ring-blue-500/50"
              : "bg-[#0B1221] border-white/[0.08] hover:border-slate-700 hover:bg-[#0f192e]"
          }`}
        >
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/15 text-blue-400 flex items-center justify-center text-lg border border-blue-500/25">
              <FaSnowflake />
            </div>
            <span
              title="Mechanical Core Services"
              className="font-mono text-xs font-bold px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30"
            >
              {loading ? <span className="inline-block h-3 w-4 rounded bg-blue-400/40 animate-pulse align-middle" /> : coreCounts.mechanical}
            </span>
          </div>
          <h3 className="font-heading text-sm font-bold text-white group-hover:text-blue-400 transition-colors">
            Mechanical Solutions
          </h3>
          <p className="text-[11px] text-slate-400 mt-0.5">
            HVAC, Fire Safety &amp; Gas Distribution
            {!loading && (
              <span className="text-blue-400/90 font-semibold"> • {counts.mechanical} Sub-Services</span>
            )}
          </p>
          {activePillar === "mechanical" && <div className="absolute bottom-0 left-0 right-0 h-1 bg-blue-500" />}
        </button>

        <button
          type="button"
          onClick={() => setActivePillar("electrical")}
          className={`p-4 sm:p-5 rounded-2xl border text-left transition-all duration-200 relative overflow-hidden group ${
            activePillar === "electrical"
              ? "bg-[#111B2E] border-amber-500 shadow-xl shadow-amber-500/10 ring-1 ring-amber-500/50"
              : "bg-[#0B1221] border-white/[0.08] hover:border-slate-700 hover:bg-[#0f192e]"
          }`}
        >
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-400 flex items-center justify-center text-lg border border-amber-500/25">
              <FaBolt />
            </div>
            <span
              title="Electrical Core Services"
              className="font-mono text-xs font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30"
            >
              {loading ? <span className="inline-block h-3 w-4 rounded bg-amber-400/40 animate-pulse align-middle" /> : coreCounts.electrical}
            </span>
          </div>
          <h3 className="font-heading text-sm font-bold text-white group-hover:text-amber-400 transition-colors">
            Electrical Solutions
          </h3>
          <p className="text-[11px] text-slate-400 mt-0.5">
            PDCP, Substations, Lighting &amp; BMS
            {!loading && (
              <span className="text-amber-400/90 font-semibold"> • {counts.electrical} Sub-Services</span>
            )}
          </p>
          {activePillar === "electrical" && <div className="absolute bottom-0 left-0 right-0 h-1 bg-amber-500" />}
        </button>

        <button
          type="button"
          onClick={() => setActivePillar("plumbing")}
          className={`p-4 sm:p-5 rounded-2xl border text-left transition-all duration-200 relative overflow-hidden group ${
            activePillar === "plumbing"
              ? "bg-[#111B2E] border-cyan-500 shadow-xl shadow-cyan-500/10 ring-1 ring-cyan-500/50"
              : "bg-[#0B1221] border-white/[0.08] hover:border-slate-700 hover:bg-[#0f192e]"
          }`}
        >
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/15 text-cyan-400 flex items-center justify-center text-lg border border-cyan-500/25">
              <FaWater />
            </div>
            <span
              title="Plumbing Core Services"
              className="font-mono text-xs font-bold px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30"
            >
              {loading ? <span className="inline-block h-3 w-4 rounded bg-cyan-400/40 animate-pulse align-middle" /> : coreCounts.plumbing}
            </span>
          </div>
          <h3 className="font-heading text-sm font-bold text-white group-hover:text-cyan-400 transition-colors">
            Plumbing Solutions
          </h3>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Water Supply, Treatment &amp; Solar
            {!loading && (
              <span className="text-cyan-400/90 font-semibold"> • {counts.plumbing} Sub-Services</span>
            )}
          </p>
          {activePillar === "plumbing" && <div className="absolute bottom-0 left-0 right-0 h-1 bg-cyan-500" />}
        </button>
      </div>

      {/* ============================================================== */}
      {/* 3. TOOLBAR CONTROLS */}
      {/* ============================================================== */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-[#0B1221] border border-white/[0.08] px-5 py-3.5 rounded-2xl">
        <div className="flex items-center gap-3">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Active View:</span>
          <span className="px-3 py-1 rounded-lg text-xs font-extrabold capitalize bg-[#111B2E] text-white border border-white/[0.08]">
            {activePillar === "all" ? "All Engineering Pillars" : `${activePillar} Solutions`}
          </span>
          <span className="text-xs text-slate-500">
            ({visibleCoreGroups.length} Core Services • {filteredCards.length} Sub-Services)
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {hasUnsavedOrder && (
            <button
              type="button"
              disabled={savingAction}
              onClick={handleSaveOrder}
              className="px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs flex items-center gap-1.5 shadow-md shadow-amber-500/20 animate-pulse transition-all"
            >
              <FaSave className="text-xs" />
              <span>{savingAction ? "Saving..." : "Save Order"}</span>
            </button>
          )}

          {/* Status Filter Dropdown */}
          <div className="flex items-center gap-1.5 bg-[#111B2E] px-2.5 py-1 rounded-xl border border-white/[0.08]">
            <FaFilter className="text-[10px] text-slate-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as "all" | "active" | "inactive")}
              aria-label="Filter by status"
              className="bg-transparent text-xs font-bold text-slate-200 focus:outline-none py-1 pr-1 cursor-pointer"
            >
              <option value="all" className="bg-[#0B1221] text-white">All Status</option>
              <option value="active" className="bg-[#0B1221] text-emerald-400">Active (Published)</option>
              <option value="inactive" className="bg-[#0B1221] text-amber-400">Inactive (Draft)</option>
            </select>
          </div>

          <div className="flex items-center bg-[#111B2E] p-1 rounded-xl border border-white/[0.08]">
            <button
              type="button"
              onClick={() => setViewMode("table")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                viewMode === "table" ? "bg-blue-600 text-white shadow-sm" : "text-slate-400 hover:text-white"
              }`}
            >
              <FaList className="text-[11px]" />
              <span>Tree Table</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                viewMode === "grid" ? "bg-blue-600 text-white shadow-sm" : "text-slate-400 hover:text-white"
              }`}
            >
              <FaThLarge className="text-[11px]" />
              <span>Grid</span>
            </button>
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 4. HIERARCHICAL TREE TABLE OR CORE ACCORDION GRID */}
      {/* ============================================================== */}
      {loading ? (
        viewMode === "table" ? (
          <TreeTableSkeleton />
        ) : (
          <AccordionSkeletonList />
        )
      ) : visibleCoreGroups.length === 0 ? (
        <div className="bg-[#0B1221] border border-white/[0.08] rounded-2xl p-14 text-center space-y-3">
          <p className="text-sm font-bold text-white">No services match your current filters</p>
          <p className="text-xs text-slate-400">
            Try clearing your search query or changing the Status / Pillar filter.
          </p>
        </div>
      ) : viewMode === "table" ? (
        <div className="bg-[#0B1221] border border-white/[0.08] rounded-2xl overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#0d1629] text-slate-400 uppercase tracking-wider text-[10px] font-extrabold border-b border-white/[0.08]">
                <tr>
                  <th className="px-5 py-3.5 min-w-[280px]">Name</th>
                  <th className="px-4 py-3.5 whitespace-nowrap">Type</th>
                  <th className="px-4 py-3.5 whitespace-nowrap">Parent</th>
                  <th className="px-4 py-3.5 whitespace-nowrap">Contains</th>
                  <th className="px-4 py-3.5 whitespace-nowrap">Status</th>
                  <th className="px-5 py-3.5 text-right whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {visibleCoreGroups.map((core) => {
                  const isCollapsed = Boolean(collapsedCores[core.slug]);
                  const coreLinkedProducts = getCoreLinkedProductsCount(core);

                  return (
                    <React.Fragment key={core.slug}>
                      {/* CORE SERVICE PARENT ROW */}
                      <tr
                        className={`bg-[#0d1629]/75 hover:bg-[#111B2E]/90 transition-colors ${
                          core.isCoreActive ? "" : "opacity-75"
                        }`}
                      >
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() =>
                                setCollapsedCores((prev) => ({ ...prev, [core.slug]: !prev[core.slug] }))
                              }
                              title={isCollapsed ? "Expand Sub-Services" : "Collapse Sub-Services"}
                              className="w-6 h-6 rounded-md bg-[#111B2E] hover:bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center border border-white/[0.08] shrink-0"
                            >
                              <FaChevronDown
                                className={`text-[9px] transition-transform duration-200 ${
                                  isCollapsed ? "-rotate-90" : ""
                                }`}
                              />
                            </button>
                            <div className="w-9 h-9 rounded-xl bg-[#111B2E] border border-white/[0.08] flex items-center justify-center text-sm shrink-0">
                              {renderIconByName(core.iconName, core.category)}
                            </div>
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="font-bold text-white text-sm">{core.code}</span>
                                <span className="text-slate-400 font-medium truncate max-w-[260px]">
                                  — {core.title}
                                </span>
                                {core.isDbBacked && (
                                  <span className="font-mono text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/25">
                                    DB
                                  </span>
                                )}
                              </div>
                              <p className="text-[11px] text-slate-400 line-clamp-1 mt-0.5">
                                {core.subtitle || core.shortDescription}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <span className="px-2.5 py-1 rounded-md text-[10px] font-extrabold uppercase tracking-wider bg-blue-500/15 text-blue-300 border border-blue-500/25">
                            Core Service
                          </span>
                        </td>

                        <td className="px-4 py-3.5 whitespace-nowrap capitalize text-slate-300 font-semibold">
                          {core.category}
                        </td>

                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {core.totalSubCount > 0 ? (
                              <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-[#111B2E] text-slate-200 border border-white/[0.08]">
                                {core.totalSubCount} sub-service{core.totalSubCount > 1 ? "s" : ""}
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-amber-500/10 text-amber-300/90 border border-amber-500/20">
                                No sub-services yet
                              </span>
                            )}
                            {coreLinkedProducts > 0 && (
                              <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-cyan-500/10 text-cyan-300 border border-cyan-500/20">
                                {coreLinkedProducts} product{coreLinkedProducts > 1 ? "s" : ""}
                              </span>
                            )}
                          </div>
                        </td>

                        <td className="px-4 py-3.5 whitespace-nowrap">
                          <ActiveToggleSwitch
                            isActive={core.isCoreActive}
                            disabled={Boolean(togglingKeys[`core:${core.id}`])}
                            onClick={() =>
                              handleToggleActive(core.slug, core.isCoreActive, core.title, `core:${core.id}`)
                            }
                          />
                        </td>

                        <td className="px-5 py-3.5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <Link
                              href={`/services/${core.category}/${core.slug}`}
                              target="_blank"
                              className="px-2.5 py-1.5 rounded-lg bg-[#111B2E] hover:bg-slate-800 text-slate-300 hover:text-white text-[11px] font-semibold border border-white/[0.08] inline-flex items-center gap-1"
                              title="Preview live Core Service page"
                            >
                              <FaExternalLinkAlt className="text-[9px] text-blue-400" />
                              <span>Preview</span>
                            </Link>
                            <button
                              type="button"
                              onClick={() => openEditCoreModal(core)}
                              className="px-2.5 py-1.5 rounded-lg bg-[#111B2E] hover:bg-amber-500/20 text-amber-300 text-[11px] font-semibold border border-amber-500/30 inline-flex items-center gap-1"
                            >
                              <FaEdit className="text-[10px]" />
                              <span>Edit</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => openAddSubModal(core.slug)}
                              className="px-2.5 py-1.5 rounded-lg bg-blue-600/20 hover:bg-blue-600 text-blue-300 hover:text-white text-[11px] font-semibold border border-blue-500/30 inline-flex items-center gap-1 transition-colors"
                              title="Add Sub-Service under this Core Service"
                            >
                              <FaPlus className="text-[9px]" />
                              <span>Sub</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteCoreService(core)}
                              disabled={savingAction}
                              className="px-2.5 py-1.5 rounded-lg bg-[#111B2E] hover:bg-rose-600 text-rose-400 hover:text-white text-[11px] font-semibold border border-rose-500/30 inline-flex items-center gap-1 transition-colors"
                            >
                              <FaTrashAlt className="text-[10px]" />
                              <span>Delete</span>
                            </button>
                          </div>
                        </td>
                      </tr>

                      {/* INDENTED SUB-SERVICE CHILD ROWS */}
                      {!isCollapsed &&
                        core.items.map((sol, index) => {
                          const subLinkedProducts = getSubLinkedProductsCount(sol);
                          return (
                            <tr
                              key={sol.id}
                              className={`hover:bg-[#111B2E]/60 transition-colors ${
                                sol.status === "DRAFT" ? "opacity-75" : ""
                              }`}
                            >
                              <td className="px-5 py-3 pl-12">
                                <div className="flex items-center gap-3">
                                  <span className="text-slate-500 font-mono text-sm select-none shrink-0">
                                    ↳
                                  </span>
                                  <div className="relative w-9 h-9 rounded-lg overflow-hidden bg-[#111B2E] border border-white/[0.08] shrink-0">
                                    {sol.bannerImage ? (
                                      <Image
                                        src={sol.bannerImage}
                                        alt={sol.title}
                                        fill
                                        className="object-cover"
                                        sizes="36px"
                                      />
                                    ) : (
                                      <div className="w-full h-full flex items-center justify-center text-slate-600 text-xs">
                                        {core.code.slice(0, 2)}
                                      </div>
                                    )}
                                  </div>
                                  <div className="min-w-0">
                                    <div className="flex items-center gap-2">
                                      <span className="font-bold text-slate-100 text-xs sm:text-[13px] truncate max-w-[250px]">
                                        {sol.title}
                                      </span>
                                      <span className="font-mono text-[9px] font-bold px-1.5 py-0.5 rounded bg-[#111B2E] text-blue-400 border border-blue-500/20 shrink-0">
                                        {sol.code}
                                      </span>
                                    </div>
                                    {sol.shortDescription && (
                                      <p className="text-[11px] text-slate-500 line-clamp-1 max-w-[320px] mt-0.5">
                                        {sol.shortDescription}
                                      </p>
                                    )}
                                  </div>
                                </div>
                              </td>

                              <td className="px-4 py-3 whitespace-nowrap">
                                <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-[#111B2E] text-slate-300 border border-white/[0.08]">
                                  Sub-service
                                </span>
                              </td>

                              <td className="px-4 py-3 whitespace-nowrap">
                                <span className="font-mono text-[11px] font-bold text-slate-300">
                                  {core.code}
                                </span>
                              </td>

                              <td className="px-4 py-3 whitespace-nowrap">
                                <div className="flex items-center gap-1.5">
                                  <span className="text-[11px] text-slate-300 font-medium">
                                    {sol.features.length} specs
                                  </span>
                                  {subLinkedProducts > 0 && (
                                    <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-cyan-500/10 text-cyan-300 border border-cyan-500/20">
                                      • {subLinkedProducts} products
                                    </span>
                                  )}
                                </div>
                              </td>

                              <td className="px-4 py-3 whitespace-nowrap">
                                <ActiveToggleSwitch
                                  isActive={sol.status === "ACTIVE"}
                                  disabled={Boolean(togglingKeys[`sub:${sol.id}`])}
                                  onClick={() =>
                                    handleToggleActive(
                                      sol.slug,
                                      sol.status === "ACTIVE",
                                      sol.title,
                                      `sub:${sol.id}`
                                    )
                                  }
                                />
                              </td>

                              <td className="px-5 py-3 text-right whitespace-nowrap">
                                <div className="inline-flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() => moveSubCard(sol.id, "up")}
                                    disabled={index === 0}
                                    title="Move Up"
                                    className="w-7 h-7 rounded-lg bg-[#111B2E] hover:bg-slate-800 disabled:opacity-30 text-slate-400 hover:text-white flex items-center justify-center border border-white/[0.06]"
                                  >
                                    <FaChevronUp className="text-[9px]" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => moveSubCard(sol.id, "down")}
                                    disabled={index === core.items.length - 1}
                                    title="Move Down"
                                    className="w-7 h-7 rounded-lg bg-[#111B2E] hover:bg-slate-800 disabled:opacity-30 text-slate-400 hover:text-white flex items-center justify-center border border-white/[0.06]"
                                  >
                                    <FaChevronDown className="text-[9px]" />
                                  </button>
                                  <Link
                                    href={`/admin/manage-solusions/edit?id=${sol.standaloneDbId || sol.id}&parent=${core.slug}`}
                                    title="Edit"
                                    className="px-2.5 py-1.5 rounded-lg bg-[#111B2E] hover:bg-blue-600 text-slate-200 hover:text-white text-[11px] font-semibold border border-white/[0.08] inline-flex items-center gap-1 transition-colors"
                                  >
                                    <FaEdit className="text-[10px]" />
                                    <span>Edit</span>
                                  </Link>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteSubCard(sol)}
                                    className="px-2.5 py-1.5 rounded-lg bg-[#111B2E] hover:bg-rose-600 text-rose-400 hover:text-white text-[11px] font-semibold border border-rose-500/25 inline-flex items-center gap-1 transition-colors"
                                  >
                                    <FaTrashAlt className="text-[10px]" />
                                    <span>Delete</span>
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="px-5 py-3 bg-[#0d1629]/80 border-t border-white/[0.06] text-[11px] text-slate-400 flex flex-wrap items-center justify-between gap-2">
            <span>
              Deleting a core service asks for confirmation and hides its nested sub-services and linked products from the live website.
            </span>
            <span className="text-slate-500 font-mono text-[10px]">
              Switch to Grid view anytime for rich card previews
            </span>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {visibleCoreGroups.map((core) => {
            const isCollapsed = Boolean(collapsedCores[core.slug]);
            const isCoreActive = core.isCoreActive;

            return (
              <div
                key={core.slug}
                className={`bg-[#0B1221] border rounded-2xl overflow-hidden shadow-lg transition-all ${
                  isCoreActive ? "border-white/[0.08]" : "border-rose-500/30 opacity-85"
                }`}
              >
                {/* Core Service Header */}
                <div className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 bg-[#0d1629] border-b border-white/[0.08]">
                  <div
                    onClick={() => setCollapsedCores((prev) => ({ ...prev, [core.slug]: !prev[core.slug] }))}
                    className="flex items-center gap-3.5 cursor-pointer select-none group"
                  >
                    <div className="w-11 h-11 rounded-xl bg-[#111B2E] border border-white/[0.08] flex items-center justify-center text-lg">
                      {renderIconByName(core.iconName, core.category)}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-base sm:text-lg font-bold text-white group-hover:text-blue-400 transition-colors">
                          {core.title}
                        </h2>
                        <span className="font-mono text-[10px] font-extrabold px-2 py-0.5 rounded bg-blue-500/15 text-blue-400 border border-blue-500/30">
                          {core.code}
                        </span>
                        {core.isDbBacked && (
                          <span className="font-mono text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                            DB SYNCED
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {core.subtitle || core.shortDescription} •{" "}
                        <span className="text-slate-500 font-mono text-[11px]">
                          {core.compliance.join(", ")}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <ActiveToggleSwitch
                      isActive={isCoreActive}
                      disabled={Boolean(togglingKeys[`core:${core.id}`])}
                      onClick={() => handleToggleActive(core.slug, isCoreActive, core.title, `core:${core.id}`)}
                    />

                    <Link
                      href={`/solusion/${core.category}/${core.slug}`}
                      target="_blank"
                      className="px-2.5 py-1.5 rounded-lg bg-[#111B2E] hover:bg-slate-800 text-slate-300 hover:text-white text-xs font-semibold border border-white/[0.08] flex items-center gap-1"
                      title="View live Core Service page"
                    >
                      <FaExternalLinkAlt className="text-[10px] text-blue-400" />
                      <span>Preview</span>
                    </Link>

                    <button
                      type="button"
                      onClick={() => openEditCoreModal(core)}
                      className="px-3 py-1.5 rounded-lg bg-[#111B2E] hover:bg-amber-500/20 text-amber-300 text-xs font-semibold border border-amber-500/30 flex items-center gap-1.5"
                      title="Edit full Core Service (PDCP structure)"
                    >
                      <FaEdit className="text-[10px]" />
                      <span>Edit Core</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteCoreService(core)}
                      disabled={savingAction}
                      className="px-2.5 py-1.5 rounded-lg bg-[#111B2E] hover:bg-rose-600 text-rose-400 hover:text-white text-xs font-semibold border border-rose-500/30 flex items-center gap-1 transition-colors"
                      title="Delete Core Service"
                    >
                      <FaTrashAlt className="text-[10px]" />
                      <span>Delete</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => openAddSubModal(core.slug)}
                      className="px-3 py-1.5 rounded-lg bg-blue-600/20 hover:bg-blue-600 text-blue-300 hover:text-white text-xs font-semibold border border-blue-500/30 transition-all flex items-center gap-1.5"
                    >
                      <FaPlus className="text-[10px]" />
                      <span>Add Here</span>
                    </button>

                    <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                      {core.items.length}
                    </span>

                    <button
                      type="button"
                      onClick={() => setCollapsedCores((prev) => ({ ...prev, [core.slug]: !prev[core.slug] }))}
                      className="w-8 h-8 rounded-lg bg-[#111B2E] hover:bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center"
                    >
                      <FaChevronDown
                        className={`text-xs transition-transform duration-200 ${isCollapsed ? "" : "rotate-180"}`}
                      />
                    </button>
                  </div>
                </div>

                {/* Sub-Services Grid / List */}
                {!isCollapsed && (
                  <div className="p-4 sm:p-6 bg-[#060B14]/60">
                    {core.items.length === 0 ? (
                      <div className="p-8 text-center bg-[#111B2E]/50 rounded-2xl border border-dashed border-white/[0.08] space-y-3">
                        <p className="text-xs sm:text-sm text-slate-400">
                          No Sub-Services added under <strong>{core.title}</strong> yet.
                        </p>
                        <button
                          type="button"
                          onClick={() => openAddSubModal(core.slug)}
                          className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-md"
                        >
                          <FaPlus className="text-[10px]" />
                          <span>Add First {core.code} Sub-Service</span>
                        </button>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                        {core.items.map((sol, index) => (
                          <div
                            key={sol.id}
                            className="bg-[#111B2E] border border-white/[0.08] hover:border-blue-500/40 rounded-2xl p-5 sm:p-6 shadow-lg transition-all duration-200 flex flex-col justify-between group/card"
                          >
                            {/* Card Header */}
                            <div className="flex items-center justify-between gap-3 pb-3.5 mb-3.5 border-b border-white/[0.08]">
                              <div className="flex items-center gap-2">
                                <span className="font-mono text-xs font-black px-2.5 py-1 rounded-md bg-[#0B1221] text-blue-400 border border-blue-500/30">
                                  {sol.code}
                                </span>
                                <ActiveToggleSwitch
                                  isActive={sol.status === "ACTIVE"}
                                  disabled={Boolean(togglingKeys[`sub:${sol.id}`])}
                                  onClick={() =>
                                    handleToggleActive(
                                      sol.slug,
                                      sol.status === "ACTIVE",
                                      sol.title,
                                      `sub:${sol.id}`
                                    )
                                  }
                                />
                              </div>

                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => moveSubCard(sol.id, "up")}
                                  disabled={index === 0}
                                  className="w-7 h-7 rounded-lg bg-[#0B1221] hover:bg-slate-800 disabled:opacity-30 text-slate-400 hover:text-white flex items-center justify-center border border-white/[0.06]"
                                  title="Move Up"
                                >
                                  <FaChevronUp className="text-[10px]" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => moveSubCard(sol.id, "down")}
                                  disabled={index === core.items.length - 1}
                                  className="w-7 h-7 rounded-lg bg-[#0B1221] hover:bg-slate-800 disabled:opacity-30 text-slate-400 hover:text-white flex items-center justify-center border border-white/[0.06]"
                                  title="Move Down"
                                >
                                  <FaChevronDown className="text-[10px]" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDuplicateSubCard(sol)}
                                  className="w-7 h-7 rounded-lg bg-[#0B1221] hover:bg-slate-800 text-slate-400 hover:text-amber-400 flex items-center justify-center border border-white/[0.06]"
                                  title="Duplicate"
                                >
                                  <FaCopy className="text-[10px]" />
                                </button>
                                <Link
                                  href={`/admin/manage-solusions/edit?id=${sol.standaloneDbId || sol.id}&parent=${core.slug}`}
                                  className="w-7 h-7 rounded-lg bg-[#0B1221] hover:bg-blue-600 text-slate-400 hover:text-white flex items-center justify-center border border-white/[0.06]"
                                  title="Edit"
                                >
                                  <FaEdit className="text-[10px]" />
                                </Link>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteSubCard(sol)}
                                  className="w-7 h-7 rounded-lg bg-[#0B1221] hover:bg-rose-600 text-slate-400 hover:text-white flex items-center justify-center border border-white/[0.06]"
                                  title="Delete"
                                >
                                  <FaTrashAlt className="text-[10px]" />
                                </button>
                              </div>
                            </div>

                            {/* Card Body */}
                            <div className="space-y-4">
                              <div className="flex gap-4 items-start">
                                <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-xl overflow-hidden bg-slate-900 border border-white/[0.08] shrink-0">
                                  <Image
                                    src={sol.bannerImage || "/images/company-info.png"}
                                    alt={sol.title}
                                    fill
                                    className="object-cover group-hover/card:scale-105 transition-transform duration-500"
                                  />
                                  <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-black/75 text-[9px] font-mono font-bold text-white">
                                    {sol.category.slice(0, 4).toUpperCase()}
                                  </span>
                                </div>

                                <div className="min-w-0 flex-1">
                                  <h3 className="font-heading font-extrabold text-white text-base leading-snug group-hover/card:text-blue-400 transition-colors truncate">
                                    {sol.title}
                                  </h3>
                                  <p className="text-xs text-slate-400 line-clamp-2 mt-1.5 leading-relaxed">
                                    {sol.shortDescription}
                                  </p>
                                </div>
                              </div>

                              {/* 2x2 Key Deliverables / Solutions we cover */}
                              <div className="pt-2 border-t border-white/[0.06]">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-2">
                                  Solutions Covered ({sol.features.length}):
                                </span>
                                <div className="grid grid-cols-2 gap-2">
                                  {sol.features.slice(0, 4).map((spec, sIdx) => (
                                    <div
                                      key={sIdx}
                                      className="p-2 rounded-lg bg-[#0B1221] border border-white/[0.05] flex items-center gap-2 text-xs text-slate-300"
                                    >
                                      <FaCheckCircle className="text-blue-400 text-[11px] shrink-0" />
                                      <span className="truncate">{spec}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>

                            {/* Card Footer */}
                            <div className="mt-4 pt-3 border-t border-white/[0.06] flex items-center justify-between text-xs text-slate-400">
                              <Link
                                href={`/admin/manage-solusions/edit?id=${sol.standaloneDbId || sol.id}&parent=${core.slug}`}
                                className="text-blue-400 hover:text-blue-300 font-semibold text-[11px] inline-flex items-center gap-1"
                              >
                                <FaEdit className="text-[10px]" />
                                <span>Edit →</span>
                              </Link>
                              <Link
                                href={`/solusion/${sol.category}/${core.slug}/${sol.slug}`}
                                target="_blank"
                                className="text-blue-400 hover:text-blue-300 font-bold flex items-center gap-1 transition-colors"
                              >
                                <span>Preview</span>
                                <FaExternalLinkAlt className="text-[9px]" />
                              </Link>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* ============================================================== */}
      {/* 5. FULL CORE SERVICE MODAL (PDCP STRUCTURE) */}
      {/* ============================================================== */}
      {coreModalOpen && (
        <CoreServiceModal
          initialData={editingCoreData}
          defaultCategory={activePillar !== "all" ? activePillar : "electrical"}
          onClose={() => {
            setCoreModalOpen(false);
            setEditingCoreData(null);
          }}
          onSuccess={async (saved, mode) => {
            setCoreModalOpen(false);
            setEditingCoreData(null);
            showToast(
              "success",
              mode === "create"
                ? `Created new Core Service "${saved.title}" in Supabase!`
                : `Updated Core Service "${saved.title}" in Supabase!`
            );
            await loadServicesFromDb(true);
          }}
        />
      )}

      {/* ============================================================== */}
      {/* 6. FULL 4-TAB SUB-SERVICE MODAL */}
      {/* ============================================================== */}
      {subModalOpen && (
        <SubServiceModal
          initialData={editingSubInitial}
          coreOptions={coreServices.map((c) => ({
            id: c.id,
            slug: c.slug,
            code: c.code,
            title: c.title,
            category: c.category,
            bannerImage: c.bannerImage,
            compliance: c.compliance,
            problems: c.problems,
            solutions: c.solutions,
            faqs: c.faqs,
          }))}
          defaultCategory={subModalDefaultCat}
          defaultParentSlug={subModalDefaultParent}
          onClose={() => {
            setSubModalOpen(false);
            setEditingSubInitial(null);
          }}
          onSave={handleSaveSubFromModal}
        />
      )}

      {/* ============================================================== */}
      {/* 7. DELETE WARNING & CONFIRMATION MODAL */}
      {/* ============================================================== */}
      {deleteConfirmTarget && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0B1221] border border-rose-500/40 rounded-3xl w-full max-w-lg shadow-2xl p-6 sm:p-7 space-y-5">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-rose-500/15 border border-rose-500/30 text-rose-400 flex items-center justify-center text-xl shrink-0">
                <FaExclamationTriangle />
              </div>
              <div className="flex-1 min-w-0">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-rose-400 block">
                  Permanent Deletion Warning
                </span>
                <h3 className="text-lg font-extrabold text-white mt-0.5">
                  {deleteConfirmTarget.type === "core"
                    ? `Delete "${deleteConfirmTarget.core.title}"?`
                    : `Delete "${deleteConfirmTarget.card.title}"?`}
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  {deleteConfirmTarget.type === "core" ? (
                    <>
                      Code: <strong className="text-slate-200 font-mono">{deleteConfirmTarget.core.code}</strong>
                    </>
                  ) : (
                    <>
                      Under Core Service:{" "}
                      <strong className="text-slate-200">{deleteConfirmTarget.card.parentCoreTitle}</strong>
                    </>
                  )}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDeleteConfirmTarget(null)}
                disabled={savingAction}
                className="w-8 h-8 rounded-full bg-[#111B2E] text-slate-400 hover:text-white flex items-center justify-center shrink-0"
              >
                <FaTimes />
              </button>
            </div>

            {deleteConfirmTarget.type === "core" && deleteConfirmTarget.childCount > 0 ? (
              <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 space-y-2.5">
                <p className="text-xs font-bold text-rose-300 flex items-center gap-2">
                  <FaExclamationTriangle className="shrink-0" />
                  <span>
                    Warning: {deleteConfirmTarget.childCount} Sub-Service
                    {deleteConfirmTarget.childCount > 1 ? "s" : ""} exist under this service!
                  </span>
                </p>
                <ul className="space-y-1 max-h-32 overflow-y-auto pl-2 text-xs text-slate-300">
                  {deleteConfirmTarget.childTitles.map((t, i) => (
                    <li key={i} className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-400 shrink-0" />
                      <span className="truncate">{t}</span>
                    </li>
                  ))}
                </ul>
                <p className="text-[11px] text-rose-200/80 pt-1 border-t border-rose-500/20">
                  Deleting this Core Service will remove it and hide all {deleteConfirmTarget.childCount} sub-service(s)
                  {deleteConfirmTarget.linkedProductsCount > 0
                    ? ` (along with ${deleteConfirmTarget.linkedProductsCount} linked catalog product reference(s))`
                    : ""}{" "}
                  from the live website. If you only want to hide it temporarily, click Cancel and toggle <strong>Inactive</strong> instead.
                </p>
              </div>
            ) : (
              <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/25 text-xs text-amber-200 leading-relaxed">
                This action will remove this item from both the Admin dashboard and the live website
                {deleteConfirmTarget.linkedProductsCount > 0
                  ? ` (note: ${deleteConfirmTarget.linkedProductsCount} linked product reference(s) may be affected)`
                  : ""}
                . Are you sure you want to proceed?
              </div>
            )}

            <div className="flex items-center justify-end gap-3 pt-2 border-t border-white/[0.08]">
              <button
                type="button"
                disabled={savingAction}
                onClick={() => setDeleteConfirmTarget(null)}
                className="px-4 py-2.5 rounded-xl bg-[#111B2E] hover:bg-slate-800 text-slate-200 text-xs font-bold border border-white/[0.08] transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={savingAction}
                onClick={executeConfirmedDelete}
                className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white text-xs font-extrabold flex items-center gap-2 shadow-lg shadow-rose-600/30 transition-all"
              >
                <FaTrashAlt className="text-[11px]" />
                <span>{savingAction ? "Deleting..." : "Confirm Delete"}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ManageSolutionsPage() {
  return (
    <Suspense fallback={<FullPageSolutionsSkeleton />}>
      <ManageSolutionsDashboard />
    </Suspense>
  );
}
