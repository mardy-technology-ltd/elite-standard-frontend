import React from "react";
import { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import {
  FaArrowLeft,
  FaArrowRight,
  FaBolt,
  FaBookOpen,
  FaCheckCircle,
  FaDownload,
  FaFilePdf,
  FaRegCalendarAlt,
  FaRegClock,
  FaShieldAlt,
  FaSnowflake,
  FaWater,
} from "react-icons/fa";

export const dynamic = "force-dynamic";

interface NewsletterArticlePageProps {
  params: {
    id: string;
  };
}

function getCategoryMeta(category: string) {
  const cat = category.toLowerCase();
  if (cat.includes("hvac") || cat.includes("air") || cat.includes("thermal")) {
    return { icon: FaSnowflake, color: "text-sky-400" };
  }
  if (cat.includes("fire") || cat.includes("safety") || cat.includes("protection")) {
    return { icon: FaShieldAlt, color: "text-red-400" };
  }
  if (cat.includes("water") || cat.includes("plumbing") || cat.includes("treatment")) {
    return { icon: FaWater, color: "text-teal-400" };
  }
  return { icon: FaBolt, color: "text-amber-400" };
}

export async function generateMetadata({
  params,
}: NewsletterArticlePageProps): Promise<Metadata> {
  const id = decodeURIComponent(params.id);
  const bulletin = await prisma.engineeringBulletin.findFirst({
    where: { id, isActive: true },
  });

  if (!bulletin) {
    return {
      title: "Bulletin Not Found | Elite Standard Limited",
    };
  }

  return {
    title: `${bulletin.title} | Engineering Newsletter`,
    description: bulletin.summary.slice(0, 160),
  };
}

export default async function NewsletterArticlePage({
  params,
}: NewsletterArticlePageProps) {
  const id = decodeURIComponent(params.id);

  const bulletin = await prisma.engineeringBulletin.findFirst({
    where: { id, isActive: true },
  });

  if (!bulletin) {
    notFound();
  }

  const relatedBulletins = await prisma.engineeringBulletin.findMany({
    where: {
      isActive: true,
      id: { not: bulletin.id },
    },
    orderBy: [{ orderIndex: "asc" }, { createdAt: "desc" }],
    take: 3,
  });

  const { icon: CategoryIcon, color: iconColor } = getCategoryMeta(bulletin.category);
  const highlights = Array.isArray(bulletin.highlights) ? bulletin.highlights : [];

  return (
    <main className="min-h-screen bg-slate-50 text-slate-800 pb-24">
      {/* 1. Article Hero Header */}
      <section className="relative bg-brand-950 text-white pt-10 pb-16 sm:pt-14 sm:pb-20 overflow-hidden border-b border-brand-900">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#0f1e36_1px,transparent_1px),linear-gradient(to_bottom,#0f1e36_1px,transparent_1px)] bg-[size:3.5rem_3.5rem] opacity-30" />
        <div className="absolute -top-24 right-1/4 w-[420px] h-[420px] bg-accent/15 rounded-full blur-[130px] pointer-events-none" />

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <Link
            href="/newsletter"
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-300 hover:text-accent transition-colors"
          >
            <FaArrowLeft className="text-[11px]" />
            <span>Back to Engineering Bulletins</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2.5">
            <span className="px-3 py-1 rounded-full bg-white/10 border border-white/15 text-amber-300 text-xs font-bold font-mono">
              {bulletin.issue}
            </span>
            <span className="px-3 py-1 rounded-full bg-white/10 border border-white/15 text-white text-xs font-bold inline-flex items-center gap-1.5">
              <CategoryIcon className={`text-xs ${iconColor}`} />
              <span>{bulletin.category}</span>
            </span>
            <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-slate-300 text-xs font-medium inline-flex items-center gap-1.5">
              <FaRegCalendarAlt className="text-[11px] text-accent" />
              <span>{bulletin.date}</span>
            </span>
            <span className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-slate-300 text-xs font-medium inline-flex items-center gap-1.5">
              <FaRegClock className="text-[11px] text-accent" />
              <span>{bulletin.readTime || "5 min read"}</span>
            </span>
          </div>

          <h1 className="font-heading text-2xl sm:text-4xl lg:text-[2.65rem] font-extrabold tracking-tight text-white leading-[1.18] max-w-4xl">
            {bulletin.title}
          </h1>

          <p className="text-xs sm:text-sm text-slate-400 font-medium">
            Curated by Elite Standard Electro-Mechanical Technical Research Board
          </p>
        </div>
      </section>

      {/* 2. Article Body & Technical Sidebar */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-20 space-y-10">
        {/* Optional Cover Image */}
        {bulletin.imageUrl && (
          <div className="relative w-full h-[240px] sm:h-[360px] lg:h-[420px] rounded-3xl overflow-hidden border border-slate-200 shadow-2xl bg-brand-950">
            <Image
              src={bulletin.imageUrl}
              alt={bulletin.title}
              fill
              priority
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 1152px"
            />
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Main Editorial Content */}
          <div className="lg:col-span-8 space-y-8">
            <article className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200/90 shadow-sm space-y-6">
              <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
                <div className="w-9 h-9 rounded-xl bg-brand-950 text-accent flex items-center justify-center shrink-0">
                  <FaBookOpen className="text-sm" />
                </div>
                <div>
                  <h2 className="font-heading font-extrabold text-brand-950 text-base sm:text-lg">
                    Executive Synopsis &amp; Technical Brief
                  </h2>
                  <p className="text-xs text-slate-400">
                    Full overview and engineering context
                  </p>
                </div>
              </div>

              <div className="text-slate-700 text-sm sm:text-base leading-relaxed whitespace-pre-line">
                {bulletin.summary}
              </div>
            </article>

            {/* Key Engineering Insights */}
            {highlights.length > 0 && (
              <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200/90 shadow-sm space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
                  <div>
                    <h2 className="font-heading font-extrabold text-brand-950 text-base sm:text-lg">
                      Key Engineering Insights
                    </h2>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Critical technical takeaways and compliance parameters
                    </p>
                  </div>
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                    {highlights.length} Technical Points
                  </span>
                </div>

                <div className="space-y-3">
                  {highlights.map((point, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-3.5 p-4 rounded-2xl bg-slate-50/90 border border-slate-100 text-sm text-slate-800 leading-relaxed"
                    >
                      <FaCheckCircle className="text-emerald-500 text-base mt-0.5 shrink-0" />
                      <span>{point}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Sidebar: Document Metadata & Actions */}
          <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
            <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-sm space-y-5">
              <h3 className="font-heading font-extrabold text-brand-950 text-base border-b border-slate-100 pb-3">
                Publication Details
              </h3>

              <dl className="space-y-3 text-xs sm:text-sm">
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-slate-500 font-medium">Issue</dt>
                  <dd className="font-bold text-brand-950 font-mono text-right">
                    {bulletin.issue}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-slate-500 font-medium">Discipline</dt>
                  <dd className="font-bold text-brand-950 text-right">{bulletin.category}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-slate-500 font-medium">Published</dt>
                  <dd className="font-bold text-brand-950 text-right">{bulletin.date}</dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-slate-500 font-medium">Reading Time</dt>
                  <dd className="font-bold text-brand-950 text-right">
                    {bulletin.readTime || "5 min read"}
                  </dd>
                </div>
              </dl>

              <div className="pt-3 border-t border-slate-100 space-y-3">
                {bulletin.pdfUrl ? (
                  <a
                    href={bulletin.pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full inline-flex items-center justify-center gap-2 bg-brand-950 hover:bg-brand-900 text-white font-bold text-xs sm:text-sm px-5 py-3.5 rounded-xl shadow-md transition-all"
                  >
                    <FaFilePdf className="text-amber-400" />
                    <span>Download Full PDF</span>
                    <FaDownload className="text-[11px]" />
                  </a>
                ) : (
                  <Link
                    href="/newsletter#subscribe"
                    className="w-full inline-flex items-center justify-center gap-2 bg-accent hover:bg-amber-500 text-brand-950 font-extrabold text-xs sm:text-sm px-5 py-3.5 rounded-xl shadow-sm transition-all"
                  >
                    <span>Subscribe for PDF Whitepapers</span>
                    <FaArrowRight className="text-xs" />
                  </Link>
                )}

                <Link
                  href="/contact?type=quotation"
                  className="w-full inline-flex items-center justify-center gap-2 bg-slate-100 hover:bg-slate-200 text-brand-950 font-bold text-xs sm:text-sm px-5 py-3 rounded-xl border border-slate-200 transition-colors"
                >
                  <span>Consult With MEP Engineers</span>
                </Link>
              </div>
            </div>

            <div className="bg-brand-950 text-white rounded-3xl p-6 border border-brand-900 space-y-3 shadow-lg">
              <span className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-accent">
                Engineering Advisory
              </span>
              <h4 className="font-heading font-extrabold text-lg leading-snug">
                Need Project-Specific BOQ or System Design?
              </h4>
              <p className="text-xs text-slate-300 leading-relaxed">
                Share your architectural drawings or technical parameters for an engineered BOQ estimate.
              </p>
              <Link
                href="/contact?type=quotation"
                className="inline-flex items-center gap-2 text-xs font-extrabold text-accent hover:underline pt-1"
              >
                <span>Request Technical Proposal</span>
                <FaArrowRight className="text-[10px]" />
              </Link>
            </div>
          </aside>
        </div>

        {/* More Bulletins */}
        {relatedBulletins.length > 0 && (
          <div className="pt-8 border-t border-slate-200 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-heading font-extrabold text-brand-950 text-xl sm:text-2xl">
                More Engineering Bulletins
              </h2>
              <Link
                href="/newsletter"
                className="text-xs font-bold text-brand-800 hover:text-accent inline-flex items-center gap-1.5"
              >
                <span>View All</span>
                <FaArrowRight className="text-[10px]" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {relatedBulletins.map((item) => {
                const { icon: RelIcon, color: relColor } = getCategoryMeta(item.category);
                return (
                  <Link
                    key={item.id}
                    href={`/newsletter/${encodeURIComponent(item.id)}`}
                    className="bg-white rounded-2xl p-5 border border-slate-200 hover:border-brand-800/40 shadow-xs hover:shadow-lg transition-all flex flex-col justify-between gap-4 group"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-mono font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
                          {item.issue}
                        </span>
                        <RelIcon className={`text-sm ${relColor}`} />
                      </div>
                      <h3 className="font-heading font-extrabold text-sm sm:text-base text-brand-950 group-hover:text-brand-800 line-clamp-2 leading-snug">
                        {item.title}
                      </h3>
                      <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                        {item.summary}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                      <span className="text-slate-400 font-medium">{item.date}</span>
                      <span className="text-brand-950 font-bold inline-flex items-center gap-1 group-hover:text-amber-600">
                        <span>Read Article</span>
                        <FaArrowRight className="text-[10px]" />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
