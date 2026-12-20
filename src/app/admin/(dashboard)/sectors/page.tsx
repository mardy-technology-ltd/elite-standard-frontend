"use client";

import React from "react";
import SectorsPageEditor from "./SectorsPageEditor";

export default function AdminSectorsPage() {
  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-5">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold text-white tracking-tight">
              Industry Sectors Page
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              Live DB
            </span>
          </div>
          <p className="text-slate-400 text-xs sm:text-sm mt-1">
            Edit the hero banner and detailed sector breakdowns displayed on the public Sectors page.
          </p>
        </div>
      </div>

      <SectorsPageEditor />
    </div>
  );
}
