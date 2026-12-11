"use client";

import React from "react";
import { FaCheck, FaListOl } from "react-icons/fa";
import { KeyActionItem, DEFAULT_KEY_ACTIONS_SUBTITLE } from "@/lib/mockData";

interface SubServiceKeyActionsEditorProps {
  subtitle: string;
  onSubtitleChange: (val: string) => void;
  actions: KeyActionItem[];
  onActionsChange: (actions: KeyActionItem[]) => void;
}

/**
 * Shared admin editor allowing selection (tick/untick) and custom descriptions
 * for the Sub-Service page's Key Actions section, plus editing its section sub-title.
 */
export default function SubServiceKeyActionsEditor({
  subtitle,
  onSubtitleChange,
  actions,
  onActionsChange,
}: SubServiceKeyActionsEditorProps) {
  const enabledCount = actions.filter((a) => a.enabled).length;

  const toggleAction = (id: string) => {
    onActionsChange(
      actions.map((a) => (a.id === id ? { ...a, enabled: !a.enabled } : a))
    );
  };

  const updateDesc = (id: string, desc: string) => {
    onActionsChange(
      actions.map((a) => (a.id === id ? { ...a, desc } : a))
    );
  };

  const setAllEnabled = (enabled: boolean) => {
    onActionsChange(actions.map((a) => ({ ...a, enabled })));
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-md space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <FaListOl className="text-blue-400 text-xs" />
          <h3 className="text-sm font-bold text-white">
            Key Actions Section Control
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20">
            {enabledCount} of {actions.length} enabled
          </span>
          <button
            type="button"
            onClick={() => setAllEnabled(true)}
            className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
          >
            Select All
          </button>
          <button
            type="button"
            onClick={() => setAllEnabled(false)}
            className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-rose-600/20 text-slate-300 hover:text-rose-300 transition-colors"
          >
            Clear
          </button>
        </div>
      </div>

      <p className="text-xs text-slate-400 leading-relaxed">
        Tick the actions to show on this Sub-Service page and customize each action&apos;s sub-title / description as well as the section sub-title below.
      </p>

      {/* Section Sub-title */}
      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-bold text-amber-300">
          Key Actions Section Sub-title
        </label>
        <input
          type="text"
          value={subtitle}
          onChange={(e) => onSubtitleChange(e.target.value)}
          placeholder={DEFAULT_KEY_ACTIONS_SUBTITLE}
          className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500 transition-colors"
        />
      </div>

      {/* 6 Action Tick Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
        {actions.map((action, idx) => (
          <div
            key={action.id}
            className={`p-3.5 rounded-xl border transition-all space-y-2.5 ${
              action.enabled
                ? "bg-slate-950 border-blue-500/40 shadow-sm"
                : "bg-slate-950/40 border-slate-800/80 opacity-65"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => toggleAction(action.id)}
                className="flex items-center gap-2.5 text-left group cursor-pointer"
              >
                <span
                  className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 transition-colors ${
                    action.enabled
                      ? "bg-blue-600 text-white shadow-sm shadow-blue-500/30"
                      : "bg-slate-900 border border-slate-700 text-transparent group-hover:border-slate-500"
                  }`}
                >
                  <FaCheck className="text-[10px]" />
                </span>
                <span className="text-[11px] font-mono font-bold text-blue-400">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <span className="text-xs font-bold text-white">
                  {action.title}
                </span>
              </button>

              <span
                className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                  action.enabled
                    ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                    : "bg-slate-800 text-slate-400"
                }`}
              >
                {action.enabled ? "Shown" : "Hidden"}
              </span>
            </div>

            <div>
              <label className="block text-[10px] font-semibold text-slate-400 mb-1">
                Action Sub-title / Description
              </label>
              <input
                type="text"
                value={action.desc}
                onChange={(e) => updateDesc(action.id, e.target.value)}
                placeholder={`Description for ${action.title}...`}
                className="w-full px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-blue-500 transition-colors"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
