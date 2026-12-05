"use client";

import React, { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  FaCheck,
  FaHandshake,
  FaSearch,
  FaExternalLinkAlt,
  FaBuilding,
  FaSync,
} from "react-icons/fa";

export interface PartnerRefItem {
  id: string;
  name: string;
  type: string;
  category: "client" | "partner" | string;
  monogram?: string | null;
  logo?: string | null;
  isActive: boolean;
}

interface BrandLogosEditorProps {
  value: string[];
  onChange: (nextIds: string[]) => void;
  title?: string;
  description?: string;
}

// Module-level cache + inflight deduplication so tab switches & modal opens are instant
let cachedPartnerItems: PartnerRefItem[] | null = null;
let lastFetchedAt = 0;
let inflightFetch: Promise<PartnerRefItem[]> | null = null;
const CACHE_TTL_MS = 60_000;

export function prefetchBrandPartners(force = false): Promise<PartnerRefItem[]> {
  const isFresh = cachedPartnerItems && Date.now() - lastFetchedAt < CACHE_TTL_MS;
  if (!force && isFresh && cachedPartnerItems) {
    return Promise.resolve(cachedPartnerItems);
  }
  if (!force && inflightFetch) {
    return inflightFetch;
  }

  inflightFetch = fetch("/api/admin/clients", { cache: "no-store" })
    .then((res) => res.json())
    .then((data) => {
      if (Array.isArray(data.items)) {
        cachedPartnerItems = data.items;
        lastFetchedAt = Date.now();
        return data.items as PartnerRefItem[];
      }
      return cachedPartnerItems || [];
    })
    .catch((err) => {
      console.error("Failed to fetch partners:", err);
      return cachedPartnerItems || [];
    })
    .finally(() => {
      inflightFetch = null;
    });

  return inflightFetch;
}

/**
 * Reusable admin selector for ticking/selecting existing Partners (and optionally Clients)
 * managed in /admin/clients to display on Core Service & Sub-Service pages.
 */
export default function BrandLogosEditor({
  value = [],
  onChange,
  title = "Official Brand & Equipment Partners",
  description = "Select which existing partners / brands to display above the CTA section on this page.",
}: BrandLogosEditorProps) {
  const [items, setItems] = useState<PartnerRefItem[]>(() => cachedPartnerItems || []);
  const [loading, setLoading] = useState(!cachedPartnerItems);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [tab, setTab] = useState<"partner" | "client" | "all">("partner");

  useEffect(() => {
    let active = true;
    prefetchBrandPartners().then((loaded) => {
      if (active) {
        setItems(loaded);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    prefetchBrandPartners(true).then((loaded) => {
      setItems(loaded);
      setRefreshing(false);
    });
  };

  const selectedSet = useMemo(() => new Set(value), [value]);

  const filteredItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (tab !== "all" && item.category !== tab) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        (item.type || "").toLowerCase().includes(q)
      );
    });
  }, [items, tab, search]);

  const toggleId = (id: string) => {
    if (selectedSet.has(id)) {
      onChange(value.filter((v) => v !== id));
    } else {
      onChange([...value, id]);
    }
  };

  const handleSelectVisible = () => {
    const merged = new Set(value);
    filteredItems.forEach((item) => merged.add(item.id));
    onChange(Array.from(merged));
  };

  const handleClearAll = () => {
    onChange([]);
  };

  const partnerCount = items.filter((i) => i.category === "partner").length;
  const clientCount = items.filter((i) => i.category === "client").length;

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-md space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <FaHandshake className="text-amber-400 text-sm" />
          <h3 className="text-sm font-bold text-white">{title}</h3>
        </div>
        <div className="flex items-center gap-2.5">
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-blue-500/15 text-blue-400 border border-blue-500/30">
            {value.length} selected
          </span>
          <button
            type="button"
            onClick={handleRefresh}
            disabled={refreshing}
            className="text-[11px] font-semibold text-slate-400 hover:text-white inline-flex items-center gap-1 transition-colors disabled:opacity-50"
            title="Refresh partners list"
          >
            <FaSync className={`text-[9px] ${refreshing ? "animate-spin" : ""}`} />
          </button>
          <Link
            href="/admin/clients"
            target="_blank"
            className="text-[11px] font-semibold text-slate-400 hover:text-amber-400 inline-flex items-center gap-1 transition-colors"
            title="Add or update partner logos in Clients & Partners"
          >
            <span>Manage Partners</span>
            <FaExternalLinkAlt className="text-[9px]" />
          </Link>
        </div>
      </div>

      <p className="text-xs text-slate-400 leading-relaxed">{description}</p>

      {/* Filter Tabs + Search + Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="inline-flex bg-slate-950 p-1 rounded-xl border border-slate-800 self-start">
          <button
            type="button"
            onClick={() => setTab("partner")}
            className={`px-3 py-1 rounded-lg text-[11px] font-bold transition-colors ${
              tab === "partner"
                ? "bg-blue-600 text-white"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Partners ({partnerCount})
          </button>
          <button
            type="button"
            onClick={() => setTab("client")}
            className={`px-3 py-1 rounded-lg text-[11px] font-bold transition-colors ${
              tab === "client"
                ? "bg-blue-600 text-white"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Clients ({clientCount})
          </button>
          <button
            type="button"
            onClick={() => setTab("all")}
            className={`px-3 py-1 rounded-lg text-[11px] font-bold transition-colors ${
              tab === "all"
                ? "bg-blue-600 text-white"
                : "text-slate-400 hover:text-white"
            }`}
          >
            All ({items.length})
          </button>
        </div>

        <div className="flex items-center gap-2 flex-1 sm:max-w-xs">
          <div className="relative flex-1">
            <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-[10px]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search brand name..."
              className="w-full pl-8 pr-3 py-1.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500"
            />
          </div>
          {filteredItems.length > 0 && (
            <button
              type="button"
              onClick={handleSelectVisible}
              className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-[11px] font-semibold text-slate-200 shrink-0"
            >
              Tick All
            </button>
          )}
          {value.length > 0 && (
            <button
              type="button"
              onClick={handleClearAll}
              className="px-2.5 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-[11px] font-semibold text-rose-400 border border-rose-500/20 shrink-0"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Checklist Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 py-2">
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-14 rounded-xl bg-slate-950/60 border border-slate-800 animate-pulse"
            />
          ))}
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="p-6 rounded-xl bg-slate-950/60 border border-dashed border-slate-800 text-center text-xs text-slate-400">
          No matching {tab === "all" ? "partners or clients" : `${tab}s`} found.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-72 overflow-y-auto pr-1">
          {filteredItems.map((item) => {
            const isChecked = selectedSet.has(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => toggleId(item.id)}
                className={`flex items-center gap-3 p-2.5 rounded-xl border text-left transition-all ${
                  isChecked
                    ? "bg-blue-600/15 border-blue-500 shadow-sm ring-1 ring-blue-500/30"
                    : "bg-slate-950 border-slate-800 hover:border-slate-700"
                }`}
              >
                {/* Checkbox */}
                <div
                  className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 transition-colors ${
                    isChecked
                      ? "bg-blue-600 text-white"
                      : "border border-slate-600 bg-slate-900"
                  }`}
                >
                  {isChecked && <FaCheck className="text-[10px]" />}
                </div>

                {/* Brand Logo / Monogram */}
                <div className="relative w-12 h-9 rounded-lg bg-white border border-slate-700 shrink-0 flex items-center justify-center overflow-hidden p-1">
                  {item.logo ? (
                    <Image
                      src={item.logo}
                      alt={item.name}
                      fill
                      unoptimized
                      className="object-contain p-0.5"
                    />
                  ) : (
                    <span className="text-[10px] font-black text-slate-900 uppercase tracking-tight">
                      {item.monogram || item.name.slice(0, 3)}
                    </span>
                  )}
                </div>

                {/* Details */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`text-xs font-bold truncate ${
                        isChecked ? "text-white" : "text-slate-200"
                      }`}
                    >
                      {item.name}
                    </span>
                    {!item.isActive && (
                      <span className="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-400 text-[9px] font-bold">
                        Hidden
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1 text-[10px] text-slate-400 truncate">
                    {item.category === "client" && (
                      <FaBuilding className="text-[8px] text-slate-500 shrink-0" />
                    )}
                    <span className="truncate">{item.type}</span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
