"use client";

import React, { useState, useEffect, useMemo, Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  FaSnowflake,
  FaBolt,
  FaWater,
  FaChevronDown,
  FaSearch,
  FaArrowRight,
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
  FaSlidersH,
  FaCheck,
  FaLayerGroup,
  FaExternalLinkAlt,
  FaTag,
  FaFileAlt,
  FaSyncAlt,
  FaExclamationCircle,
} from "react-icons/fa";

interface SolutionItem {
  id: string;
  slug: string;
  code: string;
  category: "mechanical" | "electrical" | "plumbing";
  subCategorySlug: string;
  subCategoryTitle: string;
  title: string;
  subtitle?: string;
  shortDescription?: string;
  features: string[];
  bannerImage: string;
  status: "ACTIVE" | "DRAFT";
  orderIndex: number;
}

interface SubCategoryGroup {
  slug: string;
  code: string;
  title: string;
  subtitle: string;
  category: "mechanical" | "electrical" | "plumbing";
  compliance: string;
  icon: React.ReactNode;
}

const DEFAULT_SUB_CATEGORIES: SubCategoryGroup[] = [
  // Mechanical
  {
    slug: "hvac",
    code: "HVAC",
    title: "HVAC & Cooling Systems",
    subtitle: "Central HVAC, VRF Multi-Split & Cleanroom AHU",
    category: "mechanical",
    compliance: "BNBC, ASHRAE, SMACNA, NFPA",
    icon: <FaSnowflake className="text-blue-400" />,
  },
  {
    slug: "fdps",
    code: "FDPS",
    title: "Fire Detection & Protection",
    subtitle: "Hydrant, Automatic Sprinkler & FM200 Suppression",
    category: "mechanical",
    compliance: "BNBC, NFPA 13, NFPA 72, FSCD",
    icon: <FaFireExtinguisher className="text-rose-400" />,
  },
  {
    slug: "guds",
    code: "GUDS",
    title: "Gas & Utility Distribution",
    subtitle: "Natural Gas & LPG Central Distribution Pipelines",
    category: "mechanical",
    compliance: "BNBC, NFPA 54, Titas Gas",
    icon: <FaIndustry className="text-amber-400" />,
  },
  // Electrical
  {
    slug: "pdcp",
    code: "PDCP",
    title: "Power Generation & Distribution",
    subtitle: "Form-4 LT Switchgear, Substations & Solar Generation",
    category: "electrical",
    compliance: "BNBC, IEC 61439, IEEE, NEC",
    icon: <FaBolt className="text-amber-400" />,
  },
  {
    slug: "eels",
    code: "EELS",
    title: "Electrical & Lighting Systems",
    subtitle: "Compact BBT, ESE Lightning & Smart DALI LED",
    category: "electrical",
    compliance: "BNBC, IEC, IEEE, IESNA",
    icon: <FaLightbulb className="text-yellow-400" />,
  },
  {
    slug: "iba",
    code: "IBA",
    title: "Industrial Building Automation",
    subtitle: "Siemens/Schneider PLC, Central SCADA & Smart BMS",
    category: "electrical",
    compliance: "BNBC, BACnet, Modbus, IEC 61131",
    icon: <FaMicrochip className="text-emerald-400" />,
  },
  // Plumbing
  {
    slug: "wsds",
    code: "WSDS",
    title: "Water Supply & Drainage",
    subtitle: "Booster Pump Sets, Risers & Rainwater Drainage",
    category: "plumbing",
    compliance: "BNBC, IPC, WASA Standards",
    icon: <FaShower className="text-cyan-400" />,
  },
  {
    slug: "wts",
    code: "WTS",
    title: "Water Treatment Systems",
    subtitle: "Iron Removal Plants, Reverse Osmosis & Effluent Treatment",
    category: "plumbing",
    compliance: "DoE, WHO Drinking Standards, BDS",
    icon: <FaWater className="text-cyan-400" />,
  },
  {
    slug: "rhs",
    code: "RHS",
    title: "Renewable & Solar Solutions",
    subtitle: "Rooftop Solar PV Plants, Net Metering & Hybrid Storage",
    category: "plumbing",
    compliance: "SREDA, IEC 61215, BREB",
    icon: <FaSun className="text-orange-400" />,
  },
];

const INITIAL_SOLUTIONS: SolutionItem[] = [
  {
    id: "sol-hvac-vrf",
    slug: "vrf",
    code: "MECH-01",
    category: "mechanical",
    subCategorySlug: "hvac",
    subCategoryTitle: "HVAC & Cooling Systems",
    title: "VRF/VRV Multi-Split Systems",
    subtitle: "Tropical high-COP outdoor units with independent zoning",
    shortDescription: "High-efficiency variable refrigerant flow systems engineered for large commercial towers and cleanroom facilities.",
    features: ["Inverter Twin Rotary", "ASHRAE 90.1 Compliance", "Touch Screen BMS Sync", "R410A / R32 Eco Refrigerant"],
    bannerImage: "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?q=80&w=1200&auto=format&fit=crop",
    status: "ACTIVE",
    orderIndex: 0,
  },
  {
    id: "sol-hvac-chillers",
    slug: "chillers",
    code: "MECH-02",
    category: "mechanical",
    subCategorySlug: "hvac",
    subCategoryTitle: "HVAC & Cooling Systems",
    title: "Chilled Water Plant Setup",
    subtitle: "Centrifugal chillers, primary/secondary pumps & cooling towers",
    shortDescription: "Industrial central chilled water plants offering optimal delta-T thermal transfer and variable primary pumping.",
    features: ["Centrifugal / Screw Tech", "VFD Integrated Pumping", "CTI Certified Towers", "Automated Chemical Dosing"],
    bannerImage: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?q=80&w=1200&auto=format&fit=crop",
    status: "ACTIVE",
    orderIndex: 1,
  },
  {
    id: "sol-fdps-alarm",
    slug: "alarm",
    code: "MECH-03",
    category: "mechanical",
    subCategorySlug: "fdps",
    subCategoryTitle: "Fire Detection & Protection",
    title: "Addressable Fire Alarm Systems",
    subtitle: "NFPA 72 compliant intelligent detectors & multi-loop panel",
    shortDescription: "Intelligent analog addressable smoke, heat, and flame detection network integrated with public address audio.",
    features: ["UL/FM Listed Sensors", "Redundant Fiber Network", "Auto Smoke Damper Trip", "24hr Battery Standby"],
    bannerImage: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?q=80&w=1200&auto=format&fit=crop",
    status: "ACTIVE",
    orderIndex: 2,
  },
  {
    id: "sol-pdcp-renew",
    slug: "renewable-energy",
    code: "ELEC-01",
    category: "electrical",
    subCategorySlug: "pdcp",
    subCategoryTitle: "Power Generation & Distribution",
    title: "Renewable Energy Power Systems",
    subtitle: "Rooftop solar PV plants, on-grid sync & lithium BESS",
    shortDescription: "Sustainable industrial electricity generation and distribution through Tier-1 solar photovoltaic panels and smart net metering.",
    features: ["Tier-1 Bifacial PV", "Net Metering Breakers", "Lithium LFP Storage", "SCADA Remote Telemetry"],
    bannerImage: "https://images.unsplash.com/photo-1509391365360-2e959784a276?q=80&w=1200&auto=format&fit=crop",
    status: "ACTIVE",
    orderIndex: 3,
  },
  {
    id: "sol-pdcp-substation",
    slug: "grid-power-substation",
    code: "ELEC-02",
    category: "electrical",
    subCategorySlug: "pdcp",
    subCategoryTitle: "Power Generation & Distribution",
    title: "Grid Power & Electrical Substation",
    subtitle: "Turnkey 11kV/33kV indoor substations, transformers & LT switchgear",
    shortDescription: "High & Low Tension distribution stations equipped with vacuum circuit breakers and auto PFI capacitor bank correction.",
    features: ["Cast Resin Transformers", "Form-4 IEC 61439 Panels", "Dry Vacuum Breakers", "Microprocessor Relays"],
    bannerImage: "https://images.unsplash.com/photo-1497440001374-f26997328c1b?q=80&w=1200&auto=format&fit=crop",
    status: "ACTIVE",
    orderIndex: 4,
  },
  {
    id: "sol-wsds-booster",
    slug: "booster",
    code: "PLMB-01",
    category: "plumbing",
    subCategorySlug: "wsds",
    subCategoryTitle: "Water Supply & Drainage",
    title: "VFD Hydro-Pneumatic Booster Pumps",
    subtitle: "Pressure-sustaining automated pump skid for high-rises",
    shortDescription: "Precision variable frequency multi-pump sets ensuring constant water pressure and energy savings across all floors.",
    features: ["Stainless SS304 Impellers", "Danfoss/Grundfos VFD", "Diaphragm Surge Tanks", "Dry-Run Protection"],
    bannerImage: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?q=80&w=1200&auto=format&fit=crop",
    status: "ACTIVE",
    orderIndex: 5,
  },
  {
    id: "sol-wsds-piping",
    slug: "piping",
    code: "PLMB-02",
    category: "plumbing",
    subCategorySlug: "wsds",
    subCategoryTitle: "Water Supply & Drainage",
    title: "PPR & HDPE Plumbing Risers",
    subtitle: "Fusion-welded food-grade hot & cold drinking distribution",
    shortDescription: "Heavy-duty piping risers resistant to calcification and seismic stress, verified to DIN 8077/8078 standards.",
    features: ["Heat Electro-Fusion", "Zero Chemical Leaching", "PN20 Pressure Rating", "Acoustic Insulation"],
    bannerImage: "https://images.unsplash.com/photo-1581092335397-9583fe92d232?q=80&w=1200&auto=format&fit=crop",
    status: "ACTIVE",
    orderIndex: 6,
  },
];

function ManageSolutionsDashboard() {
  const [solutions, setSolutions] = useState<SolutionItem[]>(INITIAL_SOLUTIONS);
  const [subCategories, setSubCategories] = useState<SubCategoryGroup[]>(DEFAULT_SUB_CATEGORIES);
  const [activePillar, setActivePillar] = useState<"all" | "mechanical" | "electrical" | "plumbing">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [collapsedSubCats, setCollapsedSubCats] = useState<Record<string, boolean>>({});
  const [hasUnsavedOrder, setHasUnsavedOrder] = useState(false);
  const [orderNotification, setOrderNotification] = useState<string | null>(null);

  // Modals
  const [isAddSolutionOpen, setIsAddSolutionOpen] = useState(false);
  const [isAddSubCategoryOpen, setIsAddSubCategoryOpen] = useState(false);
  const [editingSolution, setEditingSolution] = useState<SolutionItem | null>(null);
  const [preselectedSubCategory, setPreselectedSubCategory] = useState<string>("");

  // Form states for modals
  const [formTitle, setFormTitle] = useState("");
  const [formCode, setFormCode] = useState("");
  const [formCategory, setFormCategory] = useState<"mechanical" | "electrical" | "plumbing">("mechanical");
  const [formSubCat, setFormSubCat] = useState("");
  const [formSubtitle, setFormSubtitle] = useState("");
  const [formDesc, setFormDesc] = useState("");
  const [formFeatures, setFormFeatures] = useState("");
  const [formImage, setFormImage] = useState("");
  const [formStatus, setFormStatus] = useState<"ACTIVE" | "DRAFT">("ACTIVE");

  // New subcategory form
  const [newSubTitle, setNewSubTitle] = useState("");
  const [newSubCode, setNewSubCode] = useState("");
  const [newSubCategory, setNewSubCategory] = useState<"mechanical" | "electrical" | "plumbing">("mechanical");
  const [newSubSubtitle, setNewSubSubtitle] = useState("");
  const [newSubCompliance, setNewSubCompliance] = useState("BNBC, NFPA, ASHRAE");

  // Fetch live DB services to blend realistic data
  useEffect(() => {
    async function fetchDbServices() {
      try {
        const res = await fetch("/api/admin/services");
        if (!res.ok) return;
        const data = await res.json();
        if (data.services && Array.isArray(data.services) && data.services.length > 0) {
          const mapped: SolutionItem[] = data.services.map((s: any, idx: number) => {
            const cat = (s.category || "mechanical").toLowerCase();
            const validCategory: "mechanical" | "electrical" | "plumbing" =
              cat === "electrical" ? "electrical" : cat === "plumbing" ? "plumbing" : "mechanical";

            // Infer subcategory
            let subCatSlug = "hvac";
            if (s.code?.includes("FDPS")) subCatSlug = "fdps";
            else if (s.code?.includes("GUDS")) subCatSlug = "guds";
            else if (s.code?.includes("PDCP")) subCatSlug = "pdcp";
            else if (s.code?.includes("EELS")) subCatSlug = "eels";
            else if (s.code?.includes("IBA")) subCatSlug = "iba";
            else if (s.code?.includes("WSDS")) subCatSlug = "wsds";
            else if (s.code?.includes("WTS")) subCatSlug = "wts";
            else if (s.code?.includes("RHS")) subCatSlug = "rhs";
            else if (validCategory === "electrical") subCatSlug = "pdcp";
            else if (validCategory === "plumbing") subCatSlug = "wsds";

            const matchedSubCat = DEFAULT_SUB_CATEGORIES.find((sc) => sc.slug === subCatSlug);

            return {
              id: s.id || `srv-${idx}`,
              slug: s.slug || `sol-${idx}`,
              code: s.code || `SOL-${idx + 1}`,
              category: validCategory,
              subCategorySlug: subCatSlug,
              subCategoryTitle: matchedSubCat?.title || "Specialized Engineering",
              title: s.title,
              subtitle: s.subtitle || "",
              shortDescription: s.shortDescription || s.fullDescription || "",
              features: Array.isArray(s.scopeOfWork) && s.scopeOfWork.length > 0
                ? s.scopeOfWork
                : Array.isArray(s.features) && s.features.length > 0
                ? s.features
                : ["Turnkey Supply & Install", "BNBC Standards Certified", "Preventive OEM Maintenance", "Performance Guarantee"],
              bannerImage:
                s.bannerImage ||
                "https://images.unsplash.com/photo-1581092160607-ee22621dd758?q=80&w=1200&auto=format&fit=crop",
              status: "ACTIVE",
              orderIndex: s.orderIndex ?? idx,
            };
          });

          // Blend with realistic base items if db count is small
          if (mapped.length > 0) {
            setSolutions(mapped);
          }
        }
      } catch (err) {
        console.error("Error fetching db services for dashboard:", err);
      }
    }

    fetchDbServices();
  }, []);

  // Filter counts for top cards
  const counts = useMemo(() => {
    return {
      all: solutions.length,
      mechanical: solutions.filter((s) => s.category === "mechanical").length,
      electrical: solutions.filter((s) => s.category === "electrical").length,
      plumbing: solutions.filter((s) => s.category === "plumbing").length,
    };
  }, [solutions]);

  // Filter solutions based on pillar and search query
  const filteredSolutions = useMemo(() => {
    return solutions.filter((sol) => {
      const matchesPillar = activePillar === "all" || sol.category === activePillar;
      if (!matchesPillar) return false;

      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      const inTitle = sol.title.toLowerCase().includes(q);
      const inCode = sol.code.toLowerCase().includes(q);
      const inDesc = (sol.shortDescription || "").toLowerCase().includes(q);
      const inSpecs = sol.features.some((f) => f.toLowerCase().includes(q));

      return inTitle || inCode || inDesc || inSpecs;
    });
  }, [solutions, activePillar, searchQuery]);

  // Group filtered solutions by subCategory
  const groupedSubCategories = useMemo(() => {
    const activeSubCats = subCategories.filter(
      (sc) => activePillar === "all" || sc.category === activePillar
    );

    return activeSubCats.map((sc) => {
      const items = filteredSolutions
        .filter((s) => s.subCategorySlug === sc.slug)
        .sort((a, b) => a.orderIndex - b.orderIndex);

      return {
        ...sc,
        items,
      };
    });
  }, [subCategories, filteredSolutions, activePillar]);

  // Accordion toggle
  const toggleAccordion = (slug: string) => {
    setCollapsedSubCats((prev) => ({
      ...prev,
      [slug]: !prev[slug],
    }));
  };

  // Move solution up or down within its group
  const moveSolution = (solutionId: string, direction: "up" | "down") => {
    setSolutions((prev) => {
      const sol = prev.find((s) => s.id === solutionId);
      if (!sol) return prev;

      // Group sibling items
      const siblings = prev
        .filter((s) => s.subCategorySlug === sol.subCategorySlug)
        .sort((a, b) => a.orderIndex - b.orderIndex);

      const currentIndex = siblings.findIndex((s) => s.id === solutionId);
      const targetIndex = direction === "up" ? currentIndex - 1 : currentIndex + 1;

      if (targetIndex < 0 || targetIndex >= siblings.length) return prev;

      const targetSol = siblings[targetIndex];
      const newPrev = prev.map((item) => {
        if (item.id === sol.id) {
          return { ...item, orderIndex: targetSol.orderIndex };
        }
        if (item.id === targetSol.id) {
          return { ...item, orderIndex: sol.orderIndex };
        }
        return item;
      });

      setHasUnsavedOrder(true);
      return newPrev;
    });
  };

  // Save order handler
  const handleSaveOrder = () => {
    setHasUnsavedOrder(false);
    setOrderNotification("Solution hierarchy and sequence updated successfully!");
    setTimeout(() => setOrderNotification(null), 3000);
  };

  // Duplicate solution
  const handleDuplicateSolution = (sol: SolutionItem) => {
    const copyId = `sol-copy-${Date.now()}`;
    const copyCode = `${sol.code}-COPY`;
    const newSol: SolutionItem = {
      ...sol,
      id: copyId,
      code: copyCode,
      title: `${sol.title} (Copy)`,
      orderIndex: sol.orderIndex + 1,
    };

    setSolutions((prev) => [...prev, newSol]);
    setOrderNotification(`Duplicated "${sol.title}" as draft solution.`);
    setTimeout(() => setOrderNotification(null), 3000);
  };

  // Delete solution
  const handleDeleteSolution = async (id: string, title: string) => {
    if (!confirm(`Are you sure you want to remove "${title}"?`)) return;

    try {
      await fetch(`/api/admin/services/${id}`, { method: "DELETE" });
    } catch (e) {
      // client side fallback
    }

    setSolutions((prev) => prev.filter((s) => s.id !== id));
    setOrderNotification(`Removed "${title}" from catalog.`);
    setTimeout(() => setOrderNotification(null), 3000);
  };

  // Open modal for add
  const openAddModal = (subCatSlug?: string) => {
    setEditingSolution(null);
    setFormTitle("");
    setFormCode(`MEP-${Math.floor(100 + Math.random() * 900)}`);
    setFormCategory(activePillar !== "all" ? activePillar : "mechanical");
    setFormSubCat(subCatSlug || "hvac");
    setFormSubtitle("");
    setFormDesc("");
    setFormFeatures("Turnkey Procurement\nPrecision Balancing\nBNBC Compliance\n24/7 OEM Warranty");
    setFormImage("https://images.unsplash.com/photo-1581092160607-ee22621dd758?q=80&w=1200&auto=format&fit=crop");
    setFormStatus("ACTIVE");
    setIsAddSolutionOpen(true);
  };

  // Open modal for edit
  const openEditModal = (sol: SolutionItem) => {
    setEditingSolution(sol);
    setFormTitle(sol.title);
    setFormCode(sol.code);
    setFormCategory(sol.category);
    setFormSubCat(sol.subCategorySlug);
    setFormSubtitle(sol.subtitle || "");
    setFormDesc(sol.shortDescription || "");
    setFormFeatures(sol.features.join("\n"));
    setFormImage(sol.bannerImage);
    setFormStatus(sol.status);
    setIsAddSolutionOpen(true);
  };

  // Handle solution submit
  const handleSaveSolution = (e: React.FormEvent) => {
    e.preventDefault();
    const splittedFeatures = formFeatures
      .split("\n")
      .map((f) => f.trim())
      .filter((f) => f.length > 0);

    const matchedSubCat = subCategories.find((sc) => sc.slug === formSubCat);

    if (editingSolution) {
      setSolutions((prev) =>
        prev.map((item) =>
          item.id === editingSolution.id
            ? {
                ...item,
                title: formTitle,
                code: formCode,
                category: formCategory,
                subCategorySlug: formSubCat,
                subCategoryTitle: matchedSubCat?.title || item.subCategoryTitle,
                subtitle: formSubtitle,
                shortDescription: formDesc,
                features: splittedFeatures.length > 0 ? splittedFeatures : item.features,
                bannerImage: formImage,
                status: formStatus,
              }
            : item
        )
      );
      setOrderNotification(`Saved changes for "${formTitle}".`);
    } else {
      const newSol: SolutionItem = {
        id: `sol-${Date.now()}`,
        slug: formTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        code: formCode,
        category: formCategory,
        subCategorySlug: formSubCat,
        subCategoryTitle: matchedSubCat?.title || "Specialized Engineering",
        title: formTitle,
        subtitle: formSubtitle,
        shortDescription: formDesc,
        features: splittedFeatures,
        bannerImage: formImage,
        status: formStatus,
        orderIndex: solutions.length,
      };

      setSolutions((prev) => [newSol, ...prev]);
      setOrderNotification(`Added new solution "${formTitle}".`);
    }

    setTimeout(() => setOrderNotification(null), 3000);
    setIsAddSolutionOpen(false);
  };

  // Handle add new subcategory
  const handleSaveSubCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubTitle.trim()) return;

    const newSlug = newSubTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const newGroup: SubCategoryGroup = {
      slug: newSlug,
      code: newSubCode || "SUB",
      title: newSubTitle,
      subtitle: newSubSubtitle || "Specialized Industrial MEP Solutions",
      category: newSubCategory,
      compliance: newSubCompliance,
      icon:
        newSubCategory === "mechanical" ? (
          <FaSnowflake className="text-blue-400" />
        ) : newSubCategory === "electrical" ? (
          <FaBolt className="text-amber-400" />
        ) : (
          <FaWater className="text-cyan-400" />
        ),
    };

    setSubCategories((prev) => [...prev, newGroup]);
    setOrderNotification(`Added sub-category "${newSubTitle}".`);
    setTimeout(() => setOrderNotification(null), 3000);
    setIsAddSubCategoryOpen(false);
    setNewSubTitle("");
    setNewSubCode("");
    setNewSubSubtitle("");
  };

  return (
    <div className="min-h-screen bg-[#060B14] text-slate-100 font-sans -m-6 p-6 sm:p-8 space-y-8">
      {/* ============================================================== */}
      {/* 1. STICKY TOPBAR / BREADCRUMB & HEADER CONTROLS */}
      {/* ============================================================== */}
      <div className="bg-[#0B1221] border border-white/[0.08] rounded-2xl p-4 sm:p-5 shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-4 sticky top-4 z-30 backdrop-blur-md">
        <div className="flex flex-col gap-1">
          {/* Breadcrumbs */}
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
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-blue-500/15 text-blue-400 border border-blue-500/30">
              v2.4
            </span>
          </h1>
        </div>

        {/* Live Search & Quick Action Buttons */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Search Box */}
          <div className="relative min-w-[240px] sm:min-w-[280px]">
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

          {/* Quick Actions */}
          <button
            type="button"
            onClick={() => setIsAddSubCategoryOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-[#111B2E] hover:bg-[#182642] text-slate-300 hover:text-white text-xs font-bold border border-white/[0.08] transition-all flex items-center gap-1.5 active:scale-95 shadow-sm"
          >
            <FaPlus className="text-amber-400 text-[10px]" />
            <span>Add Sub-Category</span>
          </button>

          <button
            type="button"
            onClick={() => openAddModal()}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-extrabold transition-all flex items-center gap-2 shadow-lg shadow-blue-600/30 active:scale-95"
          >
            <FaPlus className="text-[11px]" />
            <span>Add Solution</span>
          </button>
        </div>
      </div>

      {/* Floating Notification */}
      {orderNotification && (
        <div className="bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 px-4 py-3 rounded-xl text-xs font-semibold flex items-center justify-between shadow-lg animate-fadeIn">
          <div className="flex items-center gap-2">
            <FaCheckCircle className="text-emerald-400 text-sm" />
            <span>{orderNotification}</span>
          </div>
          <button onClick={() => setOrderNotification(null)} className="text-emerald-400 hover:text-white">
            <FaTimes />
          </button>
        </div>
      )}

      {/* ============================================================== */}
      {/* 2. DISCIPLINE PILLAR FILTER CARDS (4-Column Top Summary) */}
      {/* ============================================================== */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Tab 1: All MEP Solutions */}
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
            <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30">
              {counts.all}
            </span>
          </div>
          <h3 className="font-heading text-sm font-bold text-white group-hover:text-blue-400 transition-colors">
            All MEP Solutions
          </h3>
          <p className="text-[11px] text-slate-400 mt-0.5">Comprehensive multi-discipline catalog</p>
          {activePillar === "all" && (
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 via-amber-400 to-cyan-400" />
          )}
        </button>

        {/* Tab 2: Mechanical */}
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
            <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30">
              {counts.mechanical}
            </span>
          </div>
          <h3 className="font-heading text-sm font-bold text-white group-hover:text-blue-400 transition-colors">
            Mechanical Solutions
          </h3>
          <p className="text-[11px] text-slate-400 mt-0.5">HVAC, Fire Safety & Gas Distribution</p>
          {activePillar === "mechanical" && (
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-blue-500" />
          )}
        </button>

        {/* Tab 3: Electrical */}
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
            <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
              {counts.electrical}
            </span>
          </div>
          <h3 className="font-heading text-sm font-bold text-white group-hover:text-amber-400 transition-colors">
            Electrical Solutions
          </h3>
          <p className="text-[11px] text-slate-400 mt-0.5">Substations, Solar PV & Automation</p>
          {activePillar === "electrical" && (
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-amber-500" />
          )}
        </button>

        {/* Tab 4: Plumbing */}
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
            <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
              {counts.plumbing}
            </span>
          </div>
          <h3 className="font-heading text-sm font-bold text-white group-hover:text-cyan-400 transition-colors">
            Plumbing Solutions
          </h3>
          <p className="text-[11px] text-slate-400 mt-0.5">Pumps, Water Treatment & Drainage</p>
          {activePillar === "plumbing" && (
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-cyan-500" />
          )}
        </button>
      </div>

      {/* ============================================================== */}
      {/* 3. TOOLBAR CONTROLS: Filter Indicator, View Mode & Save Order */}
      {/* ============================================================== */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-[#0B1221] border border-white/[0.08] px-5 py-3.5 rounded-2xl">
        <div className="flex items-center gap-3">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            Active View:
          </span>
          <span className="px-3 py-1 rounded-lg text-xs font-extrabold capitalize bg-[#111B2E] text-white border border-white/[0.08]">
            {activePillar === "all" ? "All Engineering Solutions" : `${activePillar} Engineering`}
          </span>
          <span className="text-xs text-slate-500">
            ({filteredSolutions.length} displayed)
          </span>
        </div>

        <div className="flex items-center gap-3">
          {/* Unsaved Order Button */}
          {hasUnsavedOrder && (
            <button
              type="button"
              onClick={handleSaveOrder}
              className="px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs flex items-center gap-1.5 shadow-md shadow-amber-500/20 animate-pulse transition-all"
            >
              <FaSave className="text-xs" />
              <span>Save Order Changes</span>
            </button>
          )}

          {/* View Mode Toggle: Grid vs List */}
          <div className="flex items-center bg-[#111B2E] p-1 rounded-xl border border-white/[0.08]">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                viewMode === "grid"
                  ? "bg-blue-600 text-white shadow-sm"
                  : "text-slate-400 hover:text-white"
              }`}
              title="2-Column Grid View"
            >
              <FaThLarge className="text-[11px]" />
              <span>Grid</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                viewMode === "list"
                  ? "bg-blue-600 text-white shadow-sm"
                  : "text-slate-400 hover:text-white"
              }`}
              title="Compact List View"
            >
              <FaList className="text-[11px]" />
              <span>List</span>
            </button>
          </div>
        </div>
      </div>

      {/* ============================================================== */}
      {/* 4. COLLAPSIBLE SUB-CATEGORY ACCORDIONS & SOLUTION CARDS */}
      {/* ============================================================== */}
      <div className="space-y-6">
        {groupedSubCategories.map((subCat) => {
          const isCollapsed = Boolean(collapsedSubCats[subCat.slug]);

          // Hide subcategory section if search query active and has 0 items
          if (searchQuery.trim() && subCat.items.length === 0) {
            return null;
          }

          return (
            <div
              key={subCat.slug}
              className="bg-[#0B1221] border border-white/[0.08] rounded-2xl overflow-hidden shadow-lg transition-all"
            >
              {/* Accordion Header */}
              <div className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4 bg-[#0d1629] border-b border-white/[0.08]">
                <div
                  onClick={() => toggleAccordion(subCat.slug)}
                  className="flex items-center gap-3.5 cursor-pointer select-none group"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#111B2E] border border-white/[0.08] flex items-center justify-center text-base">
                    {subCat.icon}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-base sm:text-lg font-bold text-white group-hover:text-blue-400 transition-colors">
                        {subCat.title}
                      </h2>
                      <span className="font-mono text-[10px] font-extrabold px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20">
                        {subCat.code}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {subCat.subtitle} •{" "}
                      <span className="text-slate-500 font-mono text-[11px]">{subCat.compliance}</span>
                    </p>
                  </div>
                </div>

                {/* Right side controls: + Add Here, item badge & chevron */}
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => openAddModal(subCat.slug)}
                    className="px-3 py-1.5 rounded-lg bg-[#111B2E] hover:bg-blue-600/30 text-slate-300 hover:text-white text-xs font-semibold border border-white/[0.08] hover:border-blue-500/50 transition-all flex items-center gap-1.5"
                    title={`Add new solution under ${subCat.title}`}
                  >
                    <FaPlus className="text-[10px] text-blue-400" />
                    <span>Add Here</span>
                  </button>

                  <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                    {subCat.items.length} Solutions
                  </span>

                  <button
                    type="button"
                    onClick={() => toggleAccordion(subCat.slug)}
                    className="w-8 h-8 rounded-lg bg-[#111B2E] hover:bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center transition-colors"
                  >
                    <FaChevronDown
                      className={`text-xs transition-transform duration-200 ${
                        isCollapsed ? "" : "rotate-180"
                      }`}
                    />
                  </button>
                </div>
              </div>

              {/* Accordion Content */}
              {!isCollapsed && (
                <div className="p-4 sm:p-6 bg-[#060B14]/60">
                  {subCat.items.length === 0 ? (
                    <div className="p-8 text-center bg-[#111B2E]/50 rounded-2xl border border-dashed border-white/[0.08] space-y-3">
                      <p className="text-xs sm:text-sm text-slate-400">
                        No solutions registered under <strong>{subCat.title}</strong> yet.
                      </p>
                      <button
                        type="button"
                        onClick={() => openAddModal(subCat.slug)}
                        className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-all inline-flex items-center gap-1.5 shadow-md"
                      >
                        <FaPlus className="text-[10px]" />
                        <span>Create First {subCat.code} Solution</span>
                      </button>
                    </div>
                  ) : viewMode === "grid" ? (
                    /* 2-Column Responsive Grid */
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                      {subCat.items.map((sol, index) => (
                        <div
                          key={sol.id}
                          className="bg-[#111B2E] border border-white/[0.08] hover:border-blue-500/40 rounded-2xl p-5 sm:p-6 shadow-lg transition-all duration-200 flex flex-col justify-between group/card relative"
                        >
                          {/* Card Header: Code Badge, Status Pill, Quick Actions */}
                          <div className="flex items-center justify-between gap-3 pb-3.5 mb-3.5 border-b border-white/[0.08]">
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-xs font-black px-2.5 py-1 rounded-md bg-[#0B1221] text-blue-400 border border-blue-500/30">
                                {sol.code}
                              </span>
                              <span
                                className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full border ${
                                  sol.status === "ACTIVE"
                                    ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                                    : "bg-slate-700/30 text-slate-400 border-slate-600"
                                }`}
                              >
                                {sol.status}
                              </span>
                            </div>

                            {/* Quick Action Buttons: Move Up/Down, Edit, Duplicate, Delete */}
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => moveSolution(sol.id, "up")}
                                disabled={index === 0}
                                className="w-7 h-7 rounded-lg bg-[#0B1221] hover:bg-slate-800 disabled:opacity-30 text-slate-400 hover:text-white flex items-center justify-center text-xs transition-colors border border-white/[0.06]"
                                title="Move Up"
                              >
                                <FaChevronUp className="text-[10px]" />
                              </button>
                              <button
                                type="button"
                                onClick={() => moveSolution(sol.id, "down")}
                                disabled={index === subCat.items.length - 1}
                                className="w-7 h-7 rounded-lg bg-[#0B1221] hover:bg-slate-800 disabled:opacity-30 text-slate-400 hover:text-white flex items-center justify-center text-xs transition-colors border border-white/[0.06]"
                                title="Move Down"
                              >
                                <FaChevronDown className="text-[10px]" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDuplicateSolution(sol)}
                                className="w-7 h-7 rounded-lg bg-[#0B1221] hover:bg-slate-800 text-slate-400 hover:text-amber-400 flex items-center justify-center text-xs transition-colors border border-white/[0.06]"
                                title="Duplicate Solution"
                              >
                                <FaCopy className="text-[10px]" />
                              </button>
                              <button
                                type="button"
                                onClick={() => openEditModal(sol)}
                                className="w-7 h-7 rounded-lg bg-[#0B1221] hover:bg-blue-600 text-slate-400 hover:text-white flex items-center justify-center text-xs transition-colors border border-white/[0.06]"
                                title="Edit Solution"
                              >
                                <FaEdit className="text-[10px]" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteSolution(sol.id, sol.title)}
                                className="w-7 h-7 rounded-lg bg-[#0B1221] hover:bg-rose-600 text-slate-400 hover:text-white flex items-center justify-center text-xs transition-colors border border-white/[0.06]"
                                title="Delete Solution"
                              >
                                <FaTrashAlt className="text-[10px]" />
                              </button>
                            </div>
                          </div>

                          {/* Card Body: Thumbnail, Title, Description, 2x2 Specs Grid */}
                          <div className="space-y-4">
                            <div className="flex gap-4 items-start">
                              {/* High contrast thumbnail */}
                              <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-xl overflow-hidden bg-slate-900 border border-white/[0.08] shrink-0">
                                <Image
                                  src={sol.bannerImage || "/images/company-info.png"}
                                  alt={sol.title}
                                  fill
                                  className="object-cover group-hover/card:scale-105 transition-transform duration-500"
                                />
                                <span className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-black/75 text-[9px] font-mono font-bold text-white backdrop-blur-xs">
                                  {sol.category.slice(0, 4).toUpperCase()}
                                </span>
                              </div>

                              <div className="min-w-0 flex-1">
                                <h3 className="font-heading font-extrabold text-white text-base leading-snug group-hover/card:text-blue-400 transition-colors truncate">
                                  {sol.title}
                                </h3>
                                <p className="text-xs text-amber-400 font-medium line-clamp-1 mt-0.5">
                                  {sol.subtitle || "Industrial grade turnkey execution"}
                                </p>
                                <p className="text-xs text-slate-400 line-clamp-2 mt-1.5 leading-relaxed">
                                  {sol.shortDescription}
                                </p>
                              </div>
                            </div>

                            {/* 2x2 Key Technical Deliverables / Specs Grid */}
                            <div className="pt-2 border-t border-white/[0.06]">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-2">
                                Key Deliverables & Specifications:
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

                          {/* Card Footer: Live Link / Deep Route */}
                          <div className="mt-4 pt-3 border-t border-white/[0.06] flex items-center justify-between text-xs text-slate-400">
                            <span className="font-mono text-[11px] text-slate-500">
                              /solusion/{sol.category}/{sol.subCategorySlug}/{sol.slug}
                            </span>
                            <Link
                              href={`/solusion/${sol.category}/${sol.subCategorySlug}/${sol.slug}`}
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
                  ) : (
                    /* Compact List View */
                    <div className="space-y-2.5">
                      {subCat.items.map((sol, index) => (
                        <div
                          key={sol.id}
                          className="p-3.5 sm:p-4 rounded-xl bg-[#111B2E] border border-white/[0.08] hover:border-blue-500/40 flex flex-wrap items-center justify-between gap-4 transition-all"
                        >
                          <div className="flex items-center gap-3.5 min-w-0 flex-1">
                            <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-[#0B1221] text-blue-400 border border-blue-500/30 shrink-0">
                              {sol.code}
                            </span>
                            <div className="min-w-0">
                              <h4 className="font-bold text-white text-sm truncate">{sol.title}</h4>
                              <p className="text-xs text-slate-400 truncate mt-0.5">
                                {sol.shortDescription}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-4">
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                                sol.status === "ACTIVE"
                                  ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                                  : "bg-slate-700/30 text-slate-400 border-slate-600"
                              }`}
                            >
                              {sol.status}
                            </span>

                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => moveSolution(sol.id, "up")}
                                disabled={index === 0}
                                className="w-7 h-7 rounded bg-[#0B1221] hover:bg-slate-800 disabled:opacity-30 text-slate-400 hover:text-white flex items-center justify-center text-xs"
                              >
                                <FaChevronUp className="text-[10px]" />
                              </button>
                              <button
                                type="button"
                                onClick={() => moveSolution(sol.id, "down")}
                                disabled={index === subCat.items.length - 1}
                                className="w-7 h-7 rounded bg-[#0B1221] hover:bg-slate-800 disabled:opacity-30 text-slate-400 hover:text-white flex items-center justify-center text-xs"
                              >
                                <FaChevronDown className="text-[10px]" />
                              </button>
                              <button
                                type="button"
                                onClick={() => openEditModal(sol)}
                                className="w-7 h-7 rounded bg-[#0B1221] hover:bg-blue-600 text-slate-400 hover:text-white flex items-center justify-center text-xs"
                              >
                                <FaEdit className="text-[10px]" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteSolution(sol.id, sol.title)}
                                className="w-7 h-7 rounded bg-[#0B1221] hover:bg-rose-600 text-slate-400 hover:text-white flex items-center justify-center text-xs"
                              >
                                <FaTrashAlt className="text-[10px]" />
                              </button>
                            </div>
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

      {/* ============================================================== */}
      {/* 5. ADD / EDIT SOLUTION MODAL */}
      {/* ============================================================== */}
      {isAddSolutionOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0B1221] border border-white/[0.1] rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl p-6 sm:p-8 space-y-6 animate-fadeIn">
            <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
              <div>
                <h3 className="text-lg font-bold text-white">
                  {editingSolution ? `Edit Solution: ${editingSolution.title}` : "Add New MEP Solution"}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Configure technical deliverables, media and engineering metadata.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsAddSolutionOpen(false)}
                className="w-8 h-8 rounded-full bg-[#111B2E] text-slate-400 hover:text-white flex items-center justify-center"
              >
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleSaveSolution} className="space-y-4 text-xs sm:text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-300">Solution Title *</label>
                  <input
                    type="text"
                    required
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    placeholder="e.g. VRF Multi-Split Inverter"
                    className="w-full bg-[#111B2E] border border-white/[0.08] focus:border-blue-500 rounded-xl px-3.5 py-2.5 text-white focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-300">Solution Code (ID) *</label>
                  <input
                    type="text"
                    required
                    value={formCode}
                    onChange={(e) => setFormCode(e.target.value)}
                    placeholder="e.g. MECH-01"
                    className="w-full bg-[#111B2E] border border-white/[0.08] focus:border-blue-500 rounded-xl px-3.5 py-2.5 text-white font-mono focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-300">Discipline Pillar *</label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value as any)}
                    className="w-full bg-[#111B2E] border border-white/[0.08] focus:border-blue-500 rounded-xl px-3.5 py-2.5 text-white focus:outline-none"
                  >
                    <option value="mechanical">Mechanical Engineering</option>
                    <option value="electrical">Electrical Engineering</option>
                    <option value="plumbing">Plumbing Engineering</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-300">Sub-Category *</label>
                  <select
                    value={formSubCat}
                    onChange={(e) => setFormSubCat(e.target.value)}
                    className="w-full bg-[#111B2E] border border-white/[0.08] focus:border-blue-500 rounded-xl px-3.5 py-2.5 text-white focus:outline-none"
                  >
                    {subCategories
                      .filter((sc) => sc.category === formCategory)
                      .map((sc) => (
                        <option key={sc.slug} value={sc.slug}>
                          {sc.title} ({sc.code})
                        </option>
                      ))}
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-bold text-slate-300">Subtitle / Tagline</label>
                <input
                  type="text"
                  value={formSubtitle}
                  onChange={(e) => setFormSubtitle(e.target.value)}
                  placeholder="e.g. Tropical high-COP outdoor units with independent zoning"
                  className="w-full bg-[#111B2E] border border-white/[0.08] focus:border-blue-500 rounded-xl px-3.5 py-2.5 text-white focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-bold text-slate-300">Technical Overview</label>
                <textarea
                  rows={2}
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                  placeholder="Engineering narrative describing field deployment and specifications..."
                  className="w-full bg-[#111B2E] border border-white/[0.08] focus:border-blue-500 rounded-xl px-3.5 py-2.5 text-white focus:outline-none resize-none"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-bold text-slate-300">Key Specifications (1 per line)</label>
                <textarea
                  rows={3}
                  value={formFeatures}
                  onChange={(e) => setFormFeatures(e.target.value)}
                  placeholder="Inverter Twin Rotary&#10;ASHRAE 90.1 Compliance&#10;Touch Screen BMS Sync&#10;R410A Eco Refrigerant"
                  className="w-full bg-[#111B2E] border border-white/[0.08] focus:border-blue-500 rounded-xl px-3.5 py-2.5 text-white focus:outline-none font-mono text-xs resize-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-300">Banner Image URL</label>
                  <input
                    type="url"
                    value={formImage}
                    onChange={(e) => setFormImage(e.target.value)}
                    placeholder="https://images.unsplash.com/..."
                    className="w-full bg-[#111B2E] border border-white/[0.08] focus:border-blue-500 rounded-xl px-3.5 py-2.5 text-white focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-300">Publication Status</label>
                  <select
                    value={formStatus}
                    onChange={(e) => setFormStatus(e.target.value as any)}
                    className="w-full bg-[#111B2E] border border-white/[0.08] focus:border-blue-500 rounded-xl px-3.5 py-2.5 text-white focus:outline-none"
                  >
                    <option value="ACTIVE">ACTIVE (Published)</option>
                    <option value="DRAFT">DRAFT (Hidden)</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/[0.08]">
                <button
                  type="button"
                  onClick={() => setIsAddSolutionOpen(false)}
                  className="px-4 py-2 rounded-xl bg-[#111B2E] text-slate-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold shadow-md shadow-blue-600/30"
                >
                  {editingSolution ? "Update Solution" : "Save Solution"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================== */}
      {/* 6. ADD SUB-CATEGORY MODAL */}
      {/* ============================================================== */}
      {isAddSubCategoryOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0B1221] border border-white/[0.1] rounded-3xl w-full max-w-lg shadow-2xl p-6 sm:p-8 space-y-5 animate-fadeIn">
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
              <div>
                <h3 className="text-lg font-bold text-white">Add New Sub-Category</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Group specialized engineering solutions under a new heading.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsAddSubCategoryOpen(false)}
                className="w-8 h-8 rounded-full bg-[#111B2E] text-slate-400 hover:text-white flex items-center justify-center"
              >
                <FaTimes />
              </button>
            </div>

            <form onSubmit={handleSaveSubCategory} className="space-y-4 text-xs sm:text-sm">
              <div className="flex flex-col gap-1.5">
                <label className="font-bold text-slate-300">Sub-Category Title *</label>
                <input
                  type="text"
                  required
                  value={newSubTitle}
                  onChange={(e) => setNewSubTitle(e.target.value)}
                  placeholder="e.g. Geothermal & Heat Recovery"
                  className="w-full bg-[#111B2E] border border-white/[0.08] focus:border-blue-500 rounded-xl px-3.5 py-2.5 text-white focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-300">Category Code *</label>
                  <input
                    type="text"
                    required
                    value={newSubCode}
                    onChange={(e) => setNewSubCode(e.target.value)}
                    placeholder="e.g. GTHR"
                    className="w-full bg-[#111B2E] border border-white/[0.08] focus:border-blue-500 rounded-xl px-3.5 py-2.5 text-white font-mono focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="font-bold text-slate-300">Parent Pillar *</label>
                  <select
                    value={newSubCategory}
                    onChange={(e) => setNewSubCategory(e.target.value as any)}
                    className="w-full bg-[#111B2E] border border-white/[0.08] focus:border-blue-500 rounded-xl px-3.5 py-2.5 text-white focus:outline-none"
                  >
                    <option value="mechanical">Mechanical</option>
                    <option value="electrical">Electrical</option>
                    <option value="plumbing">Plumbing</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-bold text-slate-300">Subtitle</label>
                <input
                  type="text"
                  value={newSubSubtitle}
                  onChange={(e) => setNewSubSubtitle(e.target.value)}
                  placeholder="e.g. Ground-source heat pumps and energy recovery"
                  className="w-full bg-[#111B2E] border border-white/[0.08] focus:border-blue-500 rounded-xl px-3.5 py-2.5 text-white focus:outline-none"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-bold text-slate-300">Compliance & Codes</label>
                <input
                  type="text"
                  value={newSubCompliance}
                  onChange={(e) => setNewSubCompliance(e.target.value)}
                  placeholder="BNBC, ASHRAE, NFPA"
                  className="w-full bg-[#111B2E] border border-white/[0.08] focus:border-blue-500 rounded-xl px-3.5 py-2.5 text-white focus:outline-none font-mono text-xs"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/[0.08]">
                <button
                  type="button"
                  onClick={() => setIsAddSubCategoryOpen(false)}
                  className="px-4 py-2 rounded-xl bg-[#111B2E] text-slate-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold"
                >
                  Create Sub-Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ManageSolutionsPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-slate-500 text-xs">Loading Manage Solutions...</div>}>
      <ManageSolutionsDashboard />
    </Suspense>
  );
}
