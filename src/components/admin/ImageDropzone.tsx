"use client";

import React, { useRef, useState } from "react";
import { FaCheckCircle, FaCloudUploadAlt, FaExclamationTriangle, FaTimes } from "react-icons/fa";
import {
  IMAGE_INPUT_ACCEPT,
  MAX_IMAGE_SIZE_MB,
  SUPPORTED_IMAGE_LABELS,
  uploadImageFiles,
} from "@/lib/imageUpload";

interface ImageDropzoneProps {
  multiple?: boolean;
  title?: string;
  helperText?: string;
  onUploaded: (urls: string[]) => void;
  compact?: boolean;
}

/**
 * Reusable drag-and-drop & file-picker image uploader with live progress bar,
 * supported extension hints, and inline validation feedback.
 */
export default function ImageDropzone({
  multiple = false,
  title,
  helperText,
  onUploaded,
  compact = false,
}: ImageDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [progress, setProgress] = useState<{ completed: number; total: number } | null>(null);
  const [uploadErrors, setUploadErrors] = useState<string[]>([]);
  const [lastSuccessCount, setLastSuccessCount] = useState<number | null>(null);

  const processFiles = async (files: FileList | File[]) => {
    const arr = Array.from(files);
    if (arr.length === 0) return;

    const targetFiles = multiple ? arr : [arr[0]];
    setUploadErrors([]);
    setLastSuccessCount(null);
    setProgress({ completed: 0, total: targetFiles.length });

    try {
      const result = await uploadImageFiles(targetFiles, (completed, total) => {
        setProgress({ completed, total });
      });

      if (result.urls.length > 0) {
        onUploaded(result.urls);
        setLastSuccessCount(result.urls.length);
      }
      if (result.errors.length > 0) {
        setUploadErrors(result.errors);
      }
    } finally {
      setProgress(null);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (progress) return;
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      void processFiles(e.dataTransfer.files);
    }
  };

  const isUploading = progress !== null;
  const percent =
    progress && progress.total > 0
      ? Math.round((progress.completed / progress.total) * 100)
      : 0;

  return (
    <div className="space-y-2.5">
      <div
        role="button"
        tabIndex={0}
        onClick={() => {
          if (!isUploading) inputRef.current?.click();
        }}
        onKeyDown={(e) => {
          if ((e.key === "Enter" || e.key === " ") && !isUploading) {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`relative rounded-xl border-2 border-dashed transition-all text-center select-none ${
          compact ? "px-4 py-3.5" : "px-5 py-5"
        } ${
          isUploading
            ? "border-blue-500/60 bg-blue-500/10 cursor-wait"
            : isDragging
            ? "border-blue-400 bg-blue-500/15 scale-[1.01] shadow-lg shadow-blue-500/10 cursor-copy"
            : "border-slate-700 hover:border-blue-500/70 bg-slate-950/70 hover:bg-slate-900/90 cursor-pointer"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept={IMAGE_INPUT_ACCEPT}
          multiple={multiple}
          onChange={(e) => {
            if (e.target.files) void processFiles(e.target.files);
          }}
          className="hidden"
        />

        <div className="flex flex-col items-center justify-center gap-1.5">
          <FaCloudUploadAlt
            className={`${compact ? "text-xl" : "text-2xl"} ${
              isDragging ? "text-blue-400 animate-bounce" : "text-blue-400"
            }`}
          />

          {isUploading && progress ? (
            <div className="w-full max-w-xs space-y-1.5 pt-0.5">
              <p className="text-xs font-bold text-blue-300">
                Uploading {Math.min(progress.completed + 1, progress.total)} of {progress.total}{" "}
                image{progress.total > 1 ? "s" : ""}... ({percent}%)
              </p>
              <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 transition-all duration-200"
                  style={{ width: `${Math.max(percent, 12)}%` }}
                />
              </div>
            </div>
          ) : (
            <>
              <p className="text-xs font-bold text-slate-200">
                {title ||
                  (multiple
                    ? "Drag & drop images here, or click to browse"
                    : "Drag & drop an image here, or click to browse")}
              </p>
              {helperText && (
                <p className="text-[11px] text-slate-400">{helperText}</p>
              )}
              <p className="text-[10px] font-mono text-slate-400 bg-slate-900/90 border border-slate-800 px-2.5 py-0.5 rounded-full mt-0.5">
                Supported: <span className="text-emerald-400 font-semibold">{SUPPORTED_IMAGE_LABELS}</span> &bull; Max {MAX_IMAGE_SIZE_MB} MB{multiple ? " each" : ""}
              </p>
            </>
          )}
        </div>
      </div>

      {lastSuccessCount !== null && uploadErrors.length === 0 && !isUploading && (
        <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-[11px] font-semibold">
          <span className="flex items-center gap-1.5">
            <FaCheckCircle className="shrink-0" />
            <span>
              Uploaded {lastSuccessCount} image{lastSuccessCount > 1 ? "s" : ""} smoothly!
            </span>
          </span>
          <button
            type="button"
            onClick={() => setLastSuccessCount(null)}
            className="text-emerald-300/70 hover:text-white"
            aria-label="Dismiss upload notice"
          >
            <FaTimes className="text-[10px]" />
          </button>
        </div>
      )}

      {uploadErrors.length > 0 && (
        <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-[11px] space-y-1">
          <div className="flex items-center justify-between gap-2 font-bold">
            <span className="flex items-center gap-1.5">
              <FaExclamationTriangle className="shrink-0" />
              <span>Upload Issue</span>
            </span>
            <button
              type="button"
              onClick={() => setUploadErrors([])}
              className="text-rose-300/70 hover:text-white"
              aria-label="Dismiss upload error"
            >
              <FaTimes className="text-[10px]" />
            </button>
          </div>
          <ul className="list-disc pl-4 space-y-0.5 text-rose-200/90">
            {uploadErrors.map((err, i) => (
              <li key={i}>{err}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
