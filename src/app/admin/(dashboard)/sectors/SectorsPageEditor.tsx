"use client";

import React, { useEffect, useState } from "react";
import {
  FaArrowDown,
  FaArrowUp,
  FaCheckCircle,
  FaExclamationTriangle,
  FaPlus,
  FaSave,
  FaSpinner,
  FaTimes,
  FaTrash,
  FaUndo,
} from "react-icons/fa";
import type { SectorPageItem, SectorsPageContent } from "@/lib/sectorsPageContent";

interface PointListEditorProps {
  label: string;
  items: string[];
  placeholder: string;
  onChange: (nextItems: string[]) => void;
}

function PointListEditor({ label, items, placeholder, onChange }: PointListEditorProps) {
  const handleItemChange = (idx: number, value: string) => {
    const next = [...items];
    next[idx] = value;
    onChange(next);
  };

  const handleAdd = () => {
    onChange([...items, ""]);
  };

  const handleRemove = (idx: number) => {
    onChange(items.filter((_, i) => i !== idx));
  };

  return (
    <div className="bg-slate-950/60 border border-slate-800 rounded-xl p-4 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <label className="text-xs font-semibold text-slate-200">{label}</label>
          <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
            {items.length}
          </span>
        </div>
        <button
          type="button"
          onClick={handleAdd}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 border border-blue-500/30 text-xs font-semibold transition-colors"
        >
          <FaPlus className="text-[10px]" />
          <span>Add</span>
        </button>
      </div>

      {items.length === 0 ? (
        <p className="text-xs text-slate-500 italic py-1">
          No points yet. Click &quot;Add&quot; to create one.
        </p>
      ) : (
        <div className="space-y-2">
          {items.map((item, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <span className="text-[11px] font-bold text-slate-500 w-5 text-right shrink-0">
                {idx + 1}.
              </span>
              <input
                type="text"
                value={item}
                onChange={(e) => handleItemChange(idx, e.target.value)}
                placeholder={placeholder}
                className="flex-1 px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs sm:text-sm text-slate-100 focus:outline-none focus:border-blue-500"
              />
              <button
                type="button"
                onClick={() => handleRemove(idx)}
                className="p-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 transition-colors shrink-0"
                title="Remove point"
              >
                <FaTimes className="text-xs" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function SectorsPageEditor() {
  const [content, setContent] = useState<SectorsPageContent | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch("/api/admin/sectors-page", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        if (data?.success && data.content) {
          setContent(data.content);
        } else {
          setStatusMessage({
            type: "error",
            text: data?.error || "Failed to load sectors page settings.",
          });
        }
      })
      .catch(() => {
        if (!active) return;
        setStatusMessage({
          type: "error",
          text: "Failed to load sectors page settings.",
        });
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const updateField = <K extends keyof SectorsPageContent>(
    key: K,
    value: SectorsPageContent[K]
  ) => {
    setStatusMessage(null);
    setContent((prev) => (prev ? { ...prev, [key]: value } : prev));
  };

  const updateSector = (idx: number, patch: Partial<SectorPageItem>) => {
    setStatusMessage(null);
    setContent((prev) => {
      if (!prev) return prev;
      const nextSectors = [...prev.sectors];
      nextSectors[idx] = { ...nextSectors[idx], ...patch };
      return { ...prev, sectors: nextSectors };
    });
  };

  const removeSector = (idx: number) => {
    if (!confirm("Remove this sector section from the Sectors page?")) return;
    setStatusMessage(null);
    setContent((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        sectors: prev.sectors.filter((_, i) => i !== idx),
      };
    });
  };

  const moveSector = (idx: number, dir: -1 | 1) => {
    setStatusMessage(null);
    setContent((prev) => {
      if (!prev) return prev;
      const target = idx + dir;
      if (target < 0 || target >= prev.sectors.length) return prev;
      const next = [...prev.sectors];
      [next[idx], next[target]] = [next[target], next[idx]];
      return { ...prev, sectors: next };
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content) return;
    setSaving(true);
    setStatusMessage(null);

    try {
      const cleaned: SectorsPageContent = {
        ...content,
        sectors: content.sectors.map((s) => ({
          ...s,
          specs: s.specs.map((x) => x.trim()).filter(Boolean),
          projects: s.projects.map((x) => x.trim()).filter(Boolean),
          standards: s.standards.map((x) => x.trim()).filter(Boolean),
        })),
      };

      const res = await fetch("/api/admin/sectors-page", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: cleaned }),
      });

      const data = await res.json();
      if (!res.ok || !data?.success) {
        throw new Error(data?.error || "Failed to save sectors page");
      }

      setContent(data.content);
      setStatusMessage({
        type: "success",
        text: "Sectors page saved and published to the live website.",
      });
    } catch (err: any) {
      setStatusMessage({
        type: "error",
        text: err.message || "Failed to save sectors page.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async () => {
    if (!confirm("Reset Sectors page content back to default?")) return;
    setResetting(true);
    setStatusMessage(null);

    try {
      const res = await fetch("/api/admin/sectors-page", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resetToDefault: true }),
      });
      const data = await res.json();
      if (!res.ok || !data?.success) {
        throw new Error(data?.error || "Failed to reset sectors page");
      }
      setContent(data.content);
      setStatusMessage({
        type: "success",
        text: "Sectors page restored to default content.",
      });
    } catch (err: any) {
      setStatusMessage({
        type: "error",
        text: err.message || "Failed to reset sectors page.",
      });
    } finally {
      setResetting(false);
    }
  };

  if (loading || !content) {
    return (
      <div className="bg-slate-900 rounded-2xl border border-slate-800 p-14 flex flex-col items-center justify-center gap-3 text-slate-400">
        <FaSpinner className="animate-spin text-2xl text-blue-400" />
        <p className="text-sm font-medium">Loading Sectors page editor...</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {statusMessage && (
        <div
          className={`flex items-center gap-2.5 px-4 py-3 rounded-xl border text-xs sm:text-sm font-medium ${
            statusMessage.type === "success"
              ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
              : "bg-red-500/10 border-red-500/30 text-red-300"
          }`}
        >
          {statusMessage.type === "success" ? (
            <FaCheckCircle className="shrink-0" />
          ) : (
            <FaExclamationTriangle className="shrink-0" />
          )}
          <span>{statusMessage.text}</span>
        </div>
      )}

      {/* 1. Hero Banner Section */}
      <div className="bg-slate-900 p-5 sm:p-6 rounded-2xl border border-slate-800 space-y-4">
        <div className="border-b border-slate-800 pb-3">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-200">
            Hero Banner
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Top header banner displayed on the Sectors page
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-300">
              Badge Text
            </label>
            <input
              type="text"
              value={content.heroBadge}
              onChange={(e) => updateField("heroBadge", e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-blue-500"
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-300">
              Hero Title *
            </label>
            <input
              type="text"
              required
              value={content.heroTitle}
              onChange={(e) => updateField("heroTitle", e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-300">
            Hero Subtitle
          </label>
          <textarea
            rows={2}
            value={content.heroSubtitle}
            onChange={(e) => updateField("heroSubtitle", e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-blue-500 resize-y"
          />
        </div>
      </div>

      {/* 2. Detailed Sector Sections */}
      <div className="space-y-4">
        <div className="bg-slate-900 p-5 rounded-2xl border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-200">
              Detailed Sector Breakdown ({content.sectors.length})
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Edit each sector&apos;s details and add or remove specifications, project references, and compliance codes point by point.
            </p>
          </div>
        </div>

        {content.sectors.map((sector, idx) => (
          <div
            key={`${sector.id}-${idx}`}
            className="bg-slate-900 p-5 sm:p-6 rounded-2xl border border-slate-800 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2.5">
                <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-md bg-amber-500/10 text-amber-400 border border-amber-500/20">
                  #{idx + 1}
                </span>
                <span className="font-bold text-white text-sm sm:text-base">
                  {sector.title || "Untitled Sector"}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => moveSector(idx, -1)}
                  className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 disabled:opacity-35 disabled:cursor-not-allowed text-xs transition-colors"
                  title="Move Up"
                >
                  <FaArrowUp />
                </button>
                <button
                  type="button"
                  disabled={idx === content.sectors.length - 1}
                  onClick={() => moveSector(idx, 1)}
                  className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 disabled:opacity-35 disabled:cursor-not-allowed text-xs transition-colors"
                  title="Move Down"
                >
                  <FaArrowDown />
                </button>
                <button
                  type="button"
                  onClick={() => removeSector(idx)}
                  className="p-2 rounded-lg bg-red-500/15 hover:bg-red-500/25 text-red-400 text-xs transition-colors"
                  title="Delete Sector"
                >
                  <FaTrash />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-300">
                  Sector Title *
                </label>
                <input
                  type="text"
                  required
                  value={sector.title}
                  onChange={(e) => updateSector(idx, { title: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-300">
                  Subtitle
                </label>
                <input
                  type="text"
                  value={sector.subtitle}
                  onChange={(e) => updateSector(idx, { subtitle: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-300">
                Description
              </label>
              <textarea
                rows={2}
                value={sector.description}
                onChange={(e) => updateSector(idx, { description: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-blue-500 resize-y"
              />
            </div>

            <div className="space-y-4">
              <PointListEditor
                label="Core Technical Specifications"
                items={sector.specs}
                placeholder="Enter a technical specification point..."
                onChange={(specs) => updateSector(idx, { specs })}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <PointListEditor
                  label="Key Project References"
                  items={sector.projects}
                  placeholder="Enter a project reference..."
                  onChange={(projects) => updateSector(idx, { projects })}
                />

                <PointListEditor
                  label="Sector Compliance Codes"
                  items={sector.standards}
                  placeholder="Enter a compliance code or standard..."
                  onChange={(standards) => updateSector(idx, { standards })}
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Save / Reset Controls */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
        <button
          type="button"
          onClick={handleReset}
          disabled={resetting || saving}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 text-xs font-bold transition-colors disabled:opacity-50"
        >
          {resetting ? <FaSpinner className="animate-spin" /> : <FaUndo />}
          <span>Reset to Default</span>
        </button>

        <button
          type="submit"
          disabled={saving || resetting}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-sm font-bold shadow-lg shadow-blue-600/20 transition-all disabled:opacity-60"
        >
          {saving ? <FaSpinner className="animate-spin" /> : <FaSave />}
          <span>{saving ? "Saving Changes..." : "Save Sectors Page"}</span>
        </button>
      </div>
    </form>
  );
}
