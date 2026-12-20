"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  FaArrowDown,
  FaArrowUp,
  FaCalendarAlt,
  FaCheckCircle,
  FaExclamationTriangle,
  FaExternalLinkAlt,
  FaFileContract,
  FaPlus,
  FaSave,
  FaShieldAlt,
  FaSpinner,
  FaTrash,
  FaUndo,
} from "react-icons/fa";
import type { LegalDocType, LegalPageContent, LegalSectionItem } from "@/lib/legalContent";

function formatTodayDate(): string {
  return new Date().toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export default function AdminLegalPagesEditor() {
  const [activeTab, setActiveTab] = useState<LegalDocType>("privacy");
  const [privacyDoc, setPrivacyDoc] = useState<LegalPageContent | null>(null);
  const [termsDoc, setTermsDoc] = useState<LegalPageContent | null>(null);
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
    fetch("/api/admin/legal", { cache: "no-store" })
      .then((res) => res.json())
      .then((data) => {
        if (!active) return;
        if (data?.success) {
          setPrivacyDoc(data.privacy);
          setTermsDoc(data.terms);
        } else {
          setStatusMessage({
            type: "error",
            text: data?.error || "Failed to load legal pages.",
          });
        }
      })
      .catch(() => {
        if (!active) return;
        setStatusMessage({ type: "error", text: "Failed to load legal pages." });
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const currentDoc = activeTab === "privacy" ? privacyDoc : termsDoc;

  const updateCurrentDoc = (updater: (prev: LegalPageContent) => LegalPageContent) => {
    setStatusMessage(null);
    if (activeTab === "privacy") {
      setPrivacyDoc((prev) => (prev ? updater(prev) : prev));
    } else {
      setTermsDoc((prev) => (prev ? updater(prev) : prev));
    }
  };

  const handleFieldChange = (field: "title" | "lastUpdated" | "intro", value: string) => {
    updateCurrentDoc((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSectionChange = (
    idx: number,
    patch: Partial<LegalSectionItem>
  ) => {
    updateCurrentDoc((prev) => {
      const nextSections = [...prev.sections];
      nextSections[idx] = { ...nextSections[idx], ...patch };
      return { ...prev, sections: nextSections };
    });
  };

  const handleAddSection = () => {
    updateCurrentDoc((prev) => ({
      ...prev,
      sections: [
        ...prev.sections,
        {
          id: `${activeTab}-${Date.now()}`,
          heading: `${prev.sections.length + 1}. New Section`,
          content: "",
          bullets: [],
        },
      ],
    }));
  };

  const handleRemoveSection = (idx: number) => {
    updateCurrentDoc((prev) => ({
      ...prev,
      sections: prev.sections.filter((_, i) => i !== idx),
    }));
  };

  const handleMoveSection = (idx: number, direction: -1 | 1) => {
    updateCurrentDoc((prev) => {
      const target = idx + direction;
      if (target < 0 || target >= prev.sections.length) return prev;
      const next = [...prev.sections];
      [next[idx], next[target]] = [next[target], next[idx]];
      return { ...prev, sections: next };
    });
  };

  const handleContactBoxChange = (
    patch: Partial<NonNullable<LegalPageContent["contactBox"]>>
  ) => {
    updateCurrentDoc((prev) => ({
      ...prev,
      contactBox: {
        enabled: prev.contactBox?.enabled ?? false,
        companyName: prev.contactBox?.companyName ?? "Elite Standard Limited",
        address: prev.contactBox?.address ?? "Amtola, Dhaka-1216, Bangladesh",
        email: prev.contactBox?.email ?? "elitestandardlimited@gmail.com",
        phone: prev.contactBox?.phone ?? "+880 1313-663311",
        ...patch,
      },
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentDoc) return;
    setSaving(true);
    setStatusMessage(null);

    try {
      const cleanedContent: LegalPageContent = {
        ...currentDoc,
        sections: currentDoc.sections.map((s) => ({
          ...s,
          bullets: s.bullets.map((b) => b.trim()).filter(Boolean),
        })),
      };

      const res = await fetch("/api/admin/legal", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: activeTab,
          content: cleanedContent,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data?.success) {
        throw new Error(data?.error || "Failed to save changes");
      }

      if (activeTab === "privacy") {
        setPrivacyDoc(data.content);
      } else {
        setTermsDoc(data.content);
      }

      setStatusMessage({
        type: "success",
        text: `${activeTab === "privacy" ? "Privacy Policy" : "Terms of Service"} saved and published to the live website.`,
      });
    } catch (err: any) {
      setStatusMessage({
        type: "error",
        text: err.message || "Failed to save changes.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleResetToDefault = async () => {
    const label = activeTab === "privacy" ? "Privacy Policy" : "Terms of Service";
    if (!window.confirm(`Reset ${label} back to its original default text?`)) {
      return;
    }

    setResetting(true);
    setStatusMessage(null);

    try {
      const res = await fetch("/api/admin/legal", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: activeTab,
          resetToDefault: true,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data?.success) {
        throw new Error(data?.error || "Failed to reset document");
      }

      if (activeTab === "privacy") {
        setPrivacyDoc(data.content);
      } else {
        setTermsDoc(data.content);
      }

      setStatusMessage({
        type: "success",
        text: `${label} restored to default content.`,
      });
    } catch (err: any) {
      setStatusMessage({
        type: "error",
        text: err.message || "Failed to reset document.",
      });
    } finally {
      setResetting(false);
    }
  };

  if (loading || !currentDoc) {
    return (
      <div className="max-w-5xl mx-auto py-16 flex flex-col items-center justify-center gap-3 text-slate-400">
        <FaSpinner className="animate-spin text-2xl text-blue-400" />
        <p className="text-sm font-medium">Loading Privacy Policy &amp; Terms editor...</p>
      </div>
    );
  }

  const liveHref = activeTab === "privacy" ? "/privacy" : "/terms";

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            Privacy Policy &amp; Terms of Service
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Edit legal disclosures, section content, bullet lists, and effective dates shown on the public website.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/privacy"
            target="_blank"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition-colors"
          >
            <span>Live Privacy</span>
            <FaExternalLinkAlt className="text-[10px] text-blue-400" />
          </Link>
          <Link
            href="/terms"
            target="_blank"
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition-colors"
          >
            <span>Live Terms</span>
            <FaExternalLinkAlt className="text-[10px] text-amber-400" />
          </Link>
        </div>
      </div>

      {/* Document Switcher Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex p-1 rounded-xl bg-slate-900 border border-slate-800">
          <button
            type="button"
            onClick={() => {
              setActiveTab("privacy");
              setStatusMessage(null);
            }}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs sm:text-sm font-bold transition-all ${
              activeTab === "privacy"
                ? "bg-blue-600 text-white shadow"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <FaShieldAlt />
            <span>Privacy Policy</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab("terms");
              setStatusMessage(null);
            }}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs sm:text-sm font-bold transition-all ${
              activeTab === "terms"
                ? "bg-blue-600 text-white shadow"
                : "text-slate-400 hover:text-white"
            }`}
          >
            <FaFileContract />
            <span>Terms of Service</span>
          </button>
        </div>

        <Link
          href={liveHref}
          target="_blank"
          className="text-xs font-semibold text-blue-400 hover:text-blue-300 inline-flex items-center gap-1.5"
        >
          <span>Open {activeTab === "privacy" ? "Privacy Policy" : "Terms of Service"} page</span>
          <FaExternalLinkAlt className="text-[10px]" />
        </Link>
      </div>

      {/* Status Banner */}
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

      {/* Editor Form */}
      <form onSubmit={handleSave} className="space-y-6">
        {/* General Document Metadata */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300">
            Page Header &amp; Introduction
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-300">
                Page Title *
              </label>
              <input
                type="text"
                required
                value={currentDoc.title}
                onChange={(e) => handleFieldChange("title", e.target.value)}
                className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-300">
                Last Updated Label
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={currentDoc.lastUpdated}
                  onChange={(e) => handleFieldChange("lastUpdated", e.target.value)}
                  placeholder="e.g. December 20, 2026"
                  className="flex-1 rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                />
                <button
                  type="button"
                  onClick={() => handleFieldChange("lastUpdated", formatTodayDate())}
                  className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-200 inline-flex items-center gap-1.5 shrink-0"
                  title="Set to today's date"
                >
                  <FaCalendarAlt className="text-blue-400 text-[11px]" />
                  <span>Today</span>
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-300">
              Introduction Paragraph
            </label>
            <textarea
              rows={3}
              value={currentDoc.intro}
              onChange={(e) => handleFieldChange("intro", e.target.value)}
              placeholder="Opening summary displayed above the numbered sections..."
              className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500 resize-y"
            />
          </div>
        </div>

        {/* Sections List */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300">
                Document Sections ({currentDoc.sections.length})
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Use blank lines inside content to split paragraphs. Bullet points accept one item per line.
              </p>
            </div>
            <button
              type="button"
              onClick={handleAddSection}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 border border-blue-500/30 text-xs font-bold transition-colors"
            >
              <FaPlus />
              <span>Add Section</span>
            </button>
          </div>

          {currentDoc.sections.map((section, idx) => (
            <div
              key={section.id}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4"
            >
              <div className="flex items-center justify-between gap-3 border-b border-slate-800 pb-3">
                <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                  Section #{idx + 1}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => handleMoveSection(idx, -1)}
                    className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 disabled:opacity-35 disabled:cursor-not-allowed text-xs"
                    title="Move Up"
                  >
                    <FaArrowUp />
                  </button>
                  <button
                    type="button"
                    disabled={idx === currentDoc.sections.length - 1}
                    onClick={() => handleMoveSection(idx, 1)}
                    className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 disabled:opacity-35 disabled:cursor-not-allowed text-xs"
                    title="Move Down"
                  >
                    <FaArrowDown />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemoveSection(idx)}
                    className="p-2 rounded-lg bg-red-500/15 hover:bg-red-500/25 text-red-400 text-xs"
                    title="Delete Section"
                  >
                    <FaTrash />
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-300">
                  Section Heading
                </label>
                <input
                  type="text"
                  value={section.heading}
                  onChange={(e) =>
                    handleSectionChange(idx, { heading: e.target.value })
                  }
                  placeholder="e.g. 1. Information We Collect"
                  className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-300">
                  Section Paragraphs
                </label>
                <textarea
                  rows={3}
                  value={section.content}
                  onChange={(e) =>
                    handleSectionChange(idx, { content: e.target.value })
                  }
                  placeholder="Write section body text..."
                  className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500 resize-y"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-300">
                  Bullet Points (Optional — one bullet item per line)
                </label>
                <textarea
                  rows={section.bullets.length > 0 ? Math.min(7, section.bullets.length + 1) : 2}
                  value={section.bullets.join("\n")}
                  onChange={(e) =>
                    handleSectionChange(idx, {
                      bullets: e.target.value.split("\n"),
                    })
                  }
                  placeholder="Add bullet items on separate lines (leave blank if none)..."
                  className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-blue-500 resize-y"
                />
              </div>
            </div>
          ))}
        </div>

        {/* Contact Info Box Section */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300">
                Footer Contact Box
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Display a highlighted corporate contact card at the bottom of this legal page.
              </p>
            </div>
            <label className="inline-flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={Boolean(currentDoc.contactBox?.enabled)}
                onChange={(e) => handleContactBoxChange({ enabled: e.target.checked })}
                className="w-4 h-4 rounded border-slate-600 bg-slate-950 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-xs font-semibold text-slate-200">Show Contact Box</span>
            </label>
          </div>

          {currentDoc.contactBox?.enabled && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-800">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-300">
                  Company Name
                </label>
                <input
                  type="text"
                  value={currentDoc.contactBox.companyName}
                  onChange={(e) => handleContactBoxChange({ companyName: e.target.value })}
                  className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-300">
                  Address
                </label>
                <input
                  type="text"
                  value={currentDoc.contactBox.address}
                  onChange={(e) => handleContactBoxChange({ address: e.target.value })}
                  className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-300">
                  Email
                </label>
                <input
                  type="email"
                  value={currentDoc.contactBox.email}
                  onChange={(e) => handleContactBoxChange({ email: e.target.value })}
                  className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-300">
                  Helpline
                </label>
                <input
                  type="text"
                  value={currentDoc.contactBox.phone}
                  onChange={(e) => handleContactBoxChange({ phone: e.target.value })}
                  className="w-full rounded-xl bg-slate-950 border border-slate-700 px-3.5 py-2 text-sm text-white focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>
          )}
        </div>

        {/* Sticky / Bottom Action Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-2">
          <button
            type="button"
            disabled={resetting || saving}
            onClick={handleResetToDefault}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 text-xs font-bold transition-colors disabled:opacity-50"
          >
            {resetting ? <FaSpinner className="animate-spin" /> : <FaUndo />}
            <span>Reset {activeTab === "privacy" ? "Privacy Policy" : "Terms"} to Default</span>
          </button>

          <button
            type="submit"
            disabled={saving || resetting}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-sm font-bold shadow-lg shadow-blue-600/20 transition-all disabled:opacity-60"
          >
            {saving ? <FaSpinner className="animate-spin" /> : <FaSave />}
            <span>
              {saving
                ? "Saving Changes..."
                : `Save ${activeTab === "privacy" ? "Privacy Policy" : "Terms of Service"}`}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}
