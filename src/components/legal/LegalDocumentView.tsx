import React from "react";
import Link from "next/link";
import { FaArrowLeft, FaFileContract, FaShieldAlt } from "react-icons/fa";
import { LegalDocType, LegalPageContent } from "@/lib/legalContent";

interface LegalDocumentViewProps {
  type: LegalDocType;
  content: LegalPageContent;
}

export default function LegalDocumentView({ type, content }: LegalDocumentViewProps) {
  const Icon = type === "privacy" ? FaShieldAlt : FaFileContract;
  const introParagraphs = content.intro
    ? content.intro.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean)
    : [];

  return (
    <main className="min-h-screen bg-slate-50 pt-8 md:pt-12 pb-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-bold text-brand-800 hover:text-accent uppercase tracking-wider mb-8 transition-colors"
        >
          <FaArrowLeft />
          <span>Back to Home</span>
        </Link>

        <div className="bg-white p-8 sm:p-12 rounded-3xl border border-slate-200/80 shadow-sm flex flex-col gap-6">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-6">
            <div className="w-12 h-12 rounded-xl bg-brand-900 text-accent flex items-center justify-center shadow-md shrink-0">
              <Icon className="text-xl" />
            </div>
            <div>
              <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-brand-950 tracking-tight leading-tight">
                {content.title}
              </h1>
              {content.lastUpdated && (
                <p className="text-xs text-slate-400 mt-1">
                  Last updated: {content.lastUpdated}
                </p>
              )}
            </div>
          </div>

          <div className="prose prose-slate max-w-none text-slate-600 text-sm sm:text-base leading-relaxed flex flex-col gap-6">
            {introParagraphs.map((paragraph, idx) => (
              <p key={`intro-${idx}`} className="whitespace-pre-line">
                {paragraph}
              </p>
            ))}

            {content.sections.map((section) => {
              const paragraphs = section.content
                ? section.content.split(/\n{2,}/).map((p) => p.trim()).filter(Boolean)
                : [];

              return (
                <React.Fragment key={section.id}>
                  {section.heading && (
                    <h3 className="font-heading font-extrabold text-brand-950 text-lg sm:text-xl mt-4">
                      {section.heading}
                    </h3>
                  )}

                  {paragraphs.map((para, pIdx) => (
                    <p key={`${section.id}-p-${pIdx}`} className="whitespace-pre-line">
                      {para}
                    </p>
                  ))}

                  {section.bullets.length > 0 && (
                    <ul className="list-disc pl-6 flex flex-col gap-2">
                      {section.bullets.map((bullet, bIdx) => (
                        <li key={`${section.id}-b-${bIdx}`}>{bullet}</li>
                      ))}
                    </ul>
                  )}
                </React.Fragment>
              );
            })}

            {content.contactBox?.enabled && (
              <div className="bg-slate-50 p-5 rounded-xl border border-slate-100 mt-2 text-xs sm:text-sm text-slate-700 flex flex-col gap-1">
                {content.contactBox.companyName && (
                  <span className="font-bold text-brand-950">{content.contactBox.companyName}</span>
                )}
                {content.contactBox.address && <span>{content.contactBox.address}</span>}
                {content.contactBox.email && <span>Email: {content.contactBox.email}</span>}
                {content.contactBox.phone && <span>Helpline: {content.contactBox.phone}</span>}
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
