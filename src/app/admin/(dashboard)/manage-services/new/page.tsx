"use client";

import React, { useState, useRef, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  FaArrowLeft,
  FaUpload,
  FaCheckCircle,
  FaExclamationTriangle,
  FaPlus,
  FaTrash,
  FaSave,
  FaCogs,
  FaSnowflake,
  FaFireExtinguisher,
  FaIndustry,
  FaBolt,
  FaLightbulb,
  FaMicrochip,
  FaShower,
  FaWater,
  FaSun,
} from "react-icons/fa";

const DISCIPLINES_BY_CATEGORY: Record<
  "mechanical" | "electrical" | "plumbing",
  { code: string; name: string; prefix: string; compliance: string; icon: string }[]
> = {
  mechanical: [
    {
      code: "HVAC",
      name: "Heating, Ventilation & Air Conditioning (HVAC)",
      prefix: "ESL-MEP-HVAC",
      compliance: "BNBC, ASHRAE, SMACNA, NFPA",
      icon: "FaSnowflake",
    },
    {
      code: "FDPS",
      name: "Fire Detection & Protection System (FDPS)",
      prefix: "ESL-MEP-FDPS",
      compliance: "BNBC, NFPA 13, NFPA 72, FSCD",
      icon: "FaFireExtinguisher",
    },
    {
      code: "GUDS",
      name: "Gas & Utility Distribution System (GUDS)",
      prefix: "ESL-MEP-GUDS",
      compliance: "BNBC, NFPA 54, Titas Gas",
      icon: "FaIndustry",
    },
  ],
  electrical: [
    {
      code: "PDCP",
      name: "Power Distribution & Control Panel (PDCP)",
      prefix: "ESL-MEP-PDCP",
      compliance: "BNBC, IEC 61439, IEEE, NEC",
      icon: "FaBolt",
    },
    {
      code: "EELS",
      name: "Electrical & Lighting Systems (EELS)",
      prefix: "ESL-MEP-EELS",
      compliance: "BNBC, IEC, IEEE, IESNA",
      icon: "FaLightbulb",
    },
    {
      code: "IBA",
      name: "Industrial Building Automation (IBA)",
      prefix: "ESL-MEP-IBA",
      compliance: "BNBC, BACnet, Modbus, IEC 61131",
      icon: "FaMicrochip",
    },
  ],
  plumbing: [
    {
      code: "WSDS",
      name: "Water Supply & Drainage Systems (WSDS)",
      prefix: "ESL-MEP-WSDS",
      compliance: "BNBC, IPC, WASA Standards",
      icon: "FaShower",
    },
    {
      code: "WTS",
      name: "Water Treatment Systems (WTS)",
      prefix: "ESL-MEP-WTS",
      compliance: "DoE, WHO Drinking Standards, BDS",
      icon: "FaWater",
    },
    {
      code: "RHS",
      name: "Renewable & Solar Solutions (RHS)",
      prefix: "ESL-MEP-RHS",
      compliance: "SREDA, IEC 61215, BREB",
      icon: "FaSun",
    },
  ],
};

function CreateServiceContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const categoryParam = (searchParams.get("category") || "electrical").toLowerCase() as
    | "mechanical"
    | "electrical"
    | "plumbing";
  const initialCategory: "mechanical" | "electrical" | "plumbing" = [
    "mechanical",
    "electrical",
    "plumbing",
  ].includes(categoryParam)
    ? categoryParam
    : "electrical";

  const disciplineParam = searchParams.get("discipline") || undefined;

  const [activeTab, setActiveTab] = useState<"general" | "banner" | "scope" | "faqs">("general");
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [notification, setNotification] = useState<{ type: "success" | "error"; message: string } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const availableDisciplines = DISCIPLINES_BY_CATEGORY[initialCategory] || [];
  const defaultDiscipline =
    availableDisciplines.find((d) => d.code === disciplineParam) || availableDisciplines[0];

  const [selectedDiscipline, setSelectedDiscipline] = useState<string>(
    defaultDiscipline?.code || "HVAC"
  );

  const [formData, setFormData] = useState({
    title: "",
    code: defaultDiscipline ? `${defaultDiscipline.prefix}-` : "ESL-MEP-",
    slug: "",
    category: initialCategory,
    subtitle: "",
    shortDescription: "",
    fullDescription: "",
    icon: defaultDiscipline?.icon || "FaCogs",
    bannerImage: "",
    complianceText: defaultDiscipline?.compliance || "",
    problemsText: "",
    solutionsText: "",
    scopeText: "",
    faqs: [] as { question: string; answer: string }[],
  });

  const handleDisciplineChange = (code: string) => {
    setSelectedDiscipline(code);
    const disc = availableDisciplines.find((d) => d.code === code);
    if (disc) {
      setFormData((prev) => ({
        ...prev,
        code: `${disc.prefix}-`,
        icon: disc.icon,
        complianceText: disc.compliance,
      }));
    }
  };

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const title = e.target.value;
    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");

    setFormData((prev) => ({
      ...prev,
      title,
      slug,
    }));
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const body = new FormData();
      body.append("file", file);

      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body,
      });

      const data = await res.json();
      if (data.url) {
        setFormData((prev) => ({ ...prev, bannerImage: data.url }));
      } else {
        alert(data.error || "Failed to upload image");
      }
    } catch (err) {
      console.error("Upload error:", err);
      alert("Failed to upload image. Please try again.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleAddFaq = () => {
    setFormData((prev) => ({
      ...prev,
      faqs: [...prev.faqs, { question: "", answer: "" }],
    }));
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      alert("Service Title is required");
      return;
    }

    setSubmitting(true);
    setNotification(null);

    try {
      const compliance = formData.complianceText
        .split(",")
        .map((c) => c.trim())
        .filter(Boolean);

      const problems = formData.problemsText
        .split("\n")
        .map((p) => p.trim())
        .filter(Boolean);

      const solutions = formData.solutionsText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean);

      const scopeOfWork = formData.scopeText
        .split("\n")
        .map((sc) => sc.trim())
        .filter(Boolean);

      const payload = {
        title: formData.title,
        code: formData.code,
        slug: formData.slug || formData.title.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        category: formData.category,
        subtitle: formData.subtitle,
        shortDescription: formData.shortDescription,
        fullDescription: formData.fullDescription,
        icon: formData.icon,
        bannerImage: formData.bannerImage,
        compliance,
        problems,
        solutions,
        scopeOfWork,
        subServices: [],
        faqs: formData.faqs.filter((f) => f.question.trim() && f.answer.trim()),
        orderIndex: 0,
      };

      const res = await fetch("/api/admin/services", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const resData = await res.json();
      if (!res.ok) {
        throw new Error(resData.error || "Failed to create service");
      }

      setNotification({ type: "success", message: "Service created successfully!" });
      setTimeout(() => {
        router.push(`/admin/manage-services?category=${formData.category}`);
      }, 700);
    } catch (err: any) {
      setNotification({ type: "error", message: err.message || "Failed to create service" });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 w-full max-w-5xl mx-auto pb-24 font-sans">
      {/* Top Header / Breadcrumb Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-lg">
        <div className="flex items-center gap-3">
          <Link
            href={`/admin/manage-services?category=${formData.category}`}
            className="w-10 h-10 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition-colors"
          >
            <FaArrowLeft />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-white">Create New Service</h1>
              <span className="px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-blue-500/20 text-blue-400 border border-blue-500/30">
                {formData.category}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Dedicated full-page creator for MEP services and disciplines.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href={`/admin/manage-services?category=${formData.category}`}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 font-semibold transition-colors"
          >
            Cancel
          </Link>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={submitting}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-lg shadow-blue-600/30 transition-all disabled:opacity-50"
          >
            <FaSave />
            <span>{submitting ? "Publishing..." : "Publish Service"}</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex gap-2 p-1.5 bg-slate-900 border border-slate-800 rounded-2xl overflow-x-auto">
        {[
          { id: "general", label: "General & Specs" },
          { id: "banner", label: "Media & Banner" },
          { id: "scope", label: "Scope & Solutions" },
          { id: "faqs", label: "Technical FAQs" },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${activeTab === tab.id
                ? "bg-blue-600 text-white shadow-md shadow-blue-600/30 font-bold"
                : "text-slate-400 hover:text-white hover:bg-slate-800"
              }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Notification Alert */}
      {notification && (
        <div
          className={`p-4 rounded-xl text-xs font-medium flex items-center gap-2 ${notification.type === "success"
              ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/30"
              : "bg-rose-500/10 text-rose-400 border border-rose-500/30"
            }`}
        >
          {notification.type === "success" ? <FaCheckCircle /> : <FaExclamationTriangle />}
          <span>{notification.message}</span>
        </div>
      )}

      {/* Form Card */}
      <form onSubmit={handleSubmit} className="bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 shadow-xl space-y-6">
        {/* TAB 1: General Specs */}
        {activeTab === "general" && (
          <div className="space-y-6">
            {/* Division Selector */}
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-2">
                Service <span className="text-red-400">*</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {availableDisciplines.map((d) => {
                  const isSelected = selectedDiscipline === d.code;
                  return (
                    <button
                      key={d.code}
                      type="button"
                      onClick={() => handleDisciplineChange(d.code)}
                      className={`p-3.5 rounded-xl border text-left transition-all ${isSelected
                          ? "bg-blue-600/15 border-blue-500 text-white shadow-md shadow-blue-500/10"
                          : "bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200"
                        }`}
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${isSelected
                              ? "bg-blue-500 text-white"
                              : "bg-slate-800 text-slate-400"
                            }`}
                        >
                          {d.code}
                        </span>
                        <span className="text-[10px] text-slate-500 font-semibold">{formData.category}</span>
                      </div>
                      <div className="text-xs font-bold truncate text-slate-200">
                        {d.name.split("(")[0]}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                Service Title <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={handleTitleChange}
                placeholder="e.g. VRF/VRV Multi-Split Systems"
                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500 transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">Category</label>
              <input
                type="text"
                readOnly
                value={formData.category.toUpperCase()}
                className="w-full px-3.5 py-2.5 bg-slate-950/60 border border-slate-800 rounded-xl text-xs font-semibold text-slate-400 cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">Subtitle / Punchline</label>
              <input
                type="text"
                value={formData.subtitle}
                onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
                placeholder="e.g. Tropical high-COP outdoor units engineered for variable loads"
                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500 transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">Short Overview</label>
              <textarea
                rows={3}
                value={formData.shortDescription}
                onChange={(e) => setFormData({ ...formData, shortDescription: e.target.value })}
                placeholder="Brief summary displayed on cards and overview sections..."
                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500 transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">Detailed Engineering Description</label>
              <textarea
                rows={4}
                value={formData.fullDescription}
                onChange={(e) => setFormData({ ...formData, fullDescription: e.target.value })}
                placeholder="Comprehensive technical writeup explaining installation, specs, and operation..."
                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500 transition-colors"
              />
            </div>
          </div>
        )}

        {/* TAB 2: Banner Image */}
        {activeTab === "banner" && (
          <div className="space-y-6">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">Banner Image URL</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={formData.bannerImage}
                  onChange={(e) => setFormData({ ...formData, bannerImage: e.target.value })}
                  placeholder="https://... or upload below"
                  className="flex-1 px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-all disabled:opacity-50"
                >
                  <FaUpload />
                  <span>{uploading ? "Uploading..." : "Upload"}</span>
                </button>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleImageUpload}
                  accept="image/*"
                  className="hidden"
                />
              </div>
            </div>

            {formData.bannerImage ? (
              <div className="relative h-72 sm:h-96 w-full rounded-2xl overflow-hidden border border-slate-800 bg-slate-950">
                <Image
                  src={formData.bannerImage}
                  alt="Service Banner Preview"
                  fill
                  className="object-cover"
                />
              </div>
            ) : (
              <div className="h-64 rounded-2xl border-2 border-dashed border-slate-800 flex flex-col items-center justify-center text-slate-500 gap-2">
                <FaUpload className="text-2xl" />
                <span className="text-xs">No banner image uploaded yet</span>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: Scope & Solutions */}
        {activeTab === "scope" && (
          <div className="space-y-6">
            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                Scope of Work (one item per line)
              </label>
              <textarea
                rows={4}
                value={formData.scopeText}
                onChange={(e) => setFormData({ ...formData, scopeText: e.target.value })}
                placeholder="e.g.&#10;Heat load calculation & psychrometric analysis&#10;Ductwork design & fabrication compliant with SMACNA"
                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500 transition-colors"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-bold text-rose-400 mb-1.5">
                  Client Challenges / Problems (one per line)
                </label>
                <textarea
                  rows={4}
                  value={formData.problemsText}
                  onChange={(e) => setFormData({ ...formData, problemsText: e.target.value })}
                  placeholder="e.g.&#10;High energy consumption in conventional systems&#10;Uneven temperature distribution"
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-rose-900/40 rounded-xl text-xs text-white focus:outline-none focus:border-rose-500 transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-emerald-400 mb-1.5">
                  Turnkey Engineered Solutions (one per line)
                </label>
                <textarea
                  rows={4}
                  value={formData.solutionsText}
                  onChange={(e) => setFormData({ ...formData, solutionsText: e.target.value })}
                  placeholder="e.g.&#10;Variable refrigerant flow modulating compressors with heat recovery&#10;Integrated BMS monitoring"
                  className="w-full px-3.5 py-2.5 bg-slate-950 border border-emerald-900/40 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500 transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-300 mb-1.5">
                Compliance Standards (comma-separated)
              </label>
              <input
                type="text"
                value={formData.complianceText}
                onChange={(e) => setFormData({ ...formData, complianceText: e.target.value })}
                placeholder="e.g. BNBC, ASHRAE, NFPA"
                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500 transition-colors"
              />
            </div>
          </div>
        )}

        {/* TAB 4: Technical FAQs */}
        {activeTab === "faqs" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h4 className="text-sm font-bold text-white">Engineering Clarifications & FAQs</h4>
                <p className="text-xs text-slate-400">Add common technical questions and answers for clients</p>
              </div>
              <button
                type="button"
                onClick={handleAddFaq}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-blue-600/20 hover:bg-blue-600 text-blue-400 hover:text-white text-xs font-bold transition-all border border-blue-500/30"
              >
                <FaPlus className="text-[10px]" />
                <span>Add Question</span>
              </button>
            </div>

            {formData.faqs.length === 0 ? (
              <div className="p-8 text-center text-slate-500 text-xs border border-dashed border-slate-800 rounded-2xl">
                No FAQs added yet. Click &quot;Add Question&quot; above to create technical clarifications.
              </div>
            ) : (
              <div className="space-y-4">
                {formData.faqs.map((faq, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3 relative"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono text-blue-400 font-bold">
                        Question #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveFaq(idx)}
                        className="text-slate-400 hover:text-rose-400 transition-colors text-xs"
                      >
                        <FaTrash />
                      </button>
                    </div>

                    <input
                      type="text"
                      value={faq.question}
                      onChange={(e) => handleFaqChange(idx, "question", e.target.value)}
                      placeholder="e.g. What is the expected payback period for a VRF retrofit?"
                      className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white focus:outline-none focus:border-blue-500 transition-colors"
                    />

                    <textarea
                      rows={2}
                      value={faq.answer}
                      onChange={(e) => handleFaqChange(idx, "answer", e.target.value)}
                      placeholder="e.g. Typically 3 to 4.5 years based on energy bill reductions and reduced maintenance."
                      className="w-full px-3 py-2 bg-slate-900 border border-slate-800 rounded-lg text-xs text-white focus:outline-none focus:border-blue-500 transition-colors"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Footer Actions */}
        <div className="pt-6 border-t border-slate-800 flex items-center justify-between">
          <Link
            href={`/admin/manage-services?category=${formData.category}`}
            className="text-xs text-slate-400 hover:text-white transition-colors"
          >
            Cancel & Return
          </Link>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold shadow-lg shadow-blue-600/30 transition-all disabled:opacity-50"
          >
            <FaSave />
            <span>{submitting ? "Publishing Service..." : "Publish Service"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}

export default function CreateServicePage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-slate-500 text-xs">Loading Service Creator...</div>}>
      <CreateServiceContent />
    </Suspense>
  );
}
