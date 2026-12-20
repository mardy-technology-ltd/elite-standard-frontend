import React from "react";
import { Metadata } from "next";
import ContactClient, { ContactSubServiceOption } from "./ContactClient";
import prisma from "@/lib/prisma";
import { normalizeKeyActions, servicesData } from "@/lib/mockData";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact Us & Quotation Request | Elite Standard Limited",
  description:
    "Get in touch with our Amtola, Dhaka headquarters or request an engineering BOQ estimate for HVAC, Fire safety, Substations, and Water Treatment systems.",
  keywords: [
    "Contact Elite Standard",
    "Request BOQ Estimation",
    "Amtola Dhaka Headquarters",
    "MEP Quote Bangladesh",
  ],
};

const PILLAR_ORDER: Record<string, number> = {
  mechanical: 0,
  electrical: 1,
  plumbing: 2,
};

function cleanCoreTitle(title: string): string {
  return String(title || "").replace(/\s*[-–—]\s*[A-Z0-9]{2,8}$/, "").trim();
}

function getEnabledActionTitles(rawActions: any): string[] {
  return normalizeKeyActions(rawActions)
    .filter((a) => a.enabled)
    .map((a) => a.title);
}

async function getActiveSubServiceOptions(): Promise<ContactSubServiceOption[]> {
  const hiddenSet = new Set<string>();
  let dbServices: any[] = [];

  try {
    const [settings, rows] = await Promise.all([
      prisma.siteSetting.findMany({
        where: { key: { in: ["disabled_service_slugs", "deleted_service_slugs"] } },
      }),
      prisma.service.findMany({
        orderBy: [{ orderIndex: "asc" }, { createdAt: "desc" }],
      }),
    ]);

    for (const setting of settings) {
      if (!setting?.value) continue;
      const parsed = JSON.parse(setting.value);
      if (Array.isArray(parsed)) {
        parsed.forEach((s: string) => hiddenSet.add(String(s).toLowerCase()));
      }
    }

    dbServices = rows;
  } catch (err) {
    console.error("Failed to fetch sub-services for contact page:", err);
  }

  const dbCores = dbServices.filter(
    (s) => !String(s?.code || "").toUpperCase().startsWith("ESL-MEP-")
  );
  const dbStandaloneSubs = dbServices.filter((s) =>
    String(s?.code || "").toUpperCase().startsWith("ESL-MEP-")
  );

  // Merge baseline servicesData with DB Core Services, plus any custom DB Core Services
  const coreEntries: Array<{
    code: string;
    slug: string;
    title: string;
    category: string;
    orderIndex: number;
    dbRow?: any;
    mockRow?: (typeof servicesData)[number];
  }> = [];
  const seenCoreSlugs = new Set<string>();

  servicesData.forEach((mockCore, idx) => {
    const lowerSlug = mockCore.slug.toLowerCase();
    if (hiddenSet.has(lowerSlug)) return;

    const dbMatch = dbCores.find(
      (r) =>
        String(r.slug || "").toLowerCase() === lowerSlug ||
        String(r.code || "").toUpperCase() === mockCore.code.toUpperCase()
    );
    if (dbMatch?.status === "DRAFT") return;

    seenCoreSlugs.add(lowerSlug);
    const cat = String(dbMatch?.category || mockCore.category || "mechanical").toLowerCase();
    coreEntries.push({
      code: String(dbMatch?.code || mockCore.code),
      slug: String(dbMatch?.slug || mockCore.slug),
      title: cleanCoreTitle(dbMatch?.title || mockCore.title),
      category: cat,
      orderIndex: typeof dbMatch?.orderIndex === "number" ? dbMatch.orderIndex : idx,
      dbRow: dbMatch,
      mockRow: mockCore,
    });
  });

  dbCores.forEach((dbCustom, idx) => {
    const lowerSlug = String(dbCustom.slug || "").toLowerCase();
    if (!lowerSlug || seenCoreSlugs.has(lowerSlug) || hiddenSet.has(lowerSlug)) return;
    if (dbCustom.status === "DRAFT") return;

    seenCoreSlugs.add(lowerSlug);
    coreEntries.push({
      code: String(dbCustom.code || ""),
      slug: String(dbCustom.slug),
      title: cleanCoreTitle(dbCustom.title),
      category: String(dbCustom.category || "mechanical").toLowerCase(),
      orderIndex: typeof dbCustom.orderIndex === "number" ? dbCustom.orderIndex : 100 + idx,
      dbRow: dbCustom,
    });
  });

  coreEntries.sort((a, b) => {
    const catDiff = (PILLAR_ORDER[a.category] ?? 9) - (PILLAR_ORDER[b.category] ?? 9);
    if (catDiff !== 0) return catDiff;
    return a.orderIndex - b.orderIndex;
  });

  const options: ContactSubServiceOption[] = [];
  const seenOptionKeys = new Set<string>();
  const usedStandaloneIds = new Set<string>();

  const pushOption = (opt: ContactSubServiceOption) => {
    const slugKey = opt.slug.toLowerCase();
    const titleKey = opt.title.toLowerCase();
    if (!slugKey || !titleKey) return;
    if (seenOptionKeys.has(slugKey) || seenOptionKeys.has(titleKey)) return;
    seenOptionKeys.add(slugKey);
    seenOptionKeys.add(titleKey);
    options.push(opt);
  };

  coreEntries.forEach((core) => {
    const cleanCode = core.code.replace(/^ESL-MEP-/i, "").toUpperCase();
    const rawSubs: any[] = Array.isArray(core.dbRow?.subServices)
      ? core.dbRow.subServices
      : Array.isArray(core.mockRow?.subServices)
      ? core.mockRow.subServices
      : [];

    rawSubs.forEach((sub: any) => {
      if (!sub?.title || !sub?.slug) return;
      if (sub.status === "DRAFT") return;
      const subSlugLower = String(sub.slug).toLowerCase();
      if (hiddenSet.has(subSlugLower)) return;

      const mockMatch = core.mockRow?.subServices?.find(
        (m) =>
          m.slug.toLowerCase() === subSlugLower ||
          m.title.toLowerCase() === String(sub.title).toLowerCase()
      );
      const rawKeyActions = sub.keyActions ?? sub?.sectors?.keyActions ?? mockMatch?.keyActions;

      pushOption({
        slug: String(sub.slug),
        title: String(sub.title).trim(),
        parentTitle: core.title,
        category: core.category,
        enabledKeyActions: getEnabledActionTitles(rawKeyActions),
      });
    });

    // Attach standalone ESL-MEP-* DB rows belonging to this Core Service
    dbStandaloneSubs.forEach((rel) => {
      if (usedStandaloneIds.has(rel.id)) return;
      const relCode = String(rel.code || "").toUpperCase();
      const belongsToCore =
        cleanCode && (relCode.includes(`-${cleanCode}-`) || relCode.endsWith(`-${cleanCode}`));
      if (!belongsToCore) return;

      usedStandaloneIds.add(rel.id);
      if (rel.status === "DRAFT") return;
      const relSlugLower = String(rel.slug || "").toLowerCase();
      if (hiddenSet.has(relSlugLower)) return;

      const firstSub = Array.isArray(rel.subServices) ? (rel.subServices as any[])[0] : undefined;
      const rawKeyActions = firstSub?.keyActions ?? (rel.sectors as any)?.keyActions;

      pushOption({
        slug: String(rel.slug),
        title: String(rel.title).trim(),
        parentTitle: core.title,
        category: core.category,
        enabledKeyActions: getEnabledActionTitles(rawKeyActions),
      });
    });
  });

  // Include any remaining standalone DB sub-services not matched to a Core code
  dbStandaloneSubs.forEach((rel) => {
    if (usedStandaloneIds.has(rel.id)) return;
    if (rel.status === "DRAFT") return;
    const relSlugLower = String(rel.slug || "").toLowerCase();
    if (hiddenSet.has(relSlugLower)) return;

    const firstSub = Array.isArray(rel.subServices) ? (rel.subServices as any[])[0] : undefined;
    const rawKeyActions = firstSub?.keyActions ?? (rel.sectors as any)?.keyActions;
    const cat = String(rel.category || "mechanical").toLowerCase();

    pushOption({
      slug: String(rel.slug),
      title: String(rel.title).trim(),
      parentTitle: "Additional Sub-Services",
      category: cat,
      enabledKeyActions: getEnabledActionTitles(rawKeyActions),
    });
  });

  return options;
}

interface ContactPageProps {
  searchParams?: {
    sub?: string;
    service?: string;
    type?: string;
  };
}

export default async function ContactPage({ searchParams }: ContactPageProps) {
  const subServiceOptions = await getActiveSubServiceOptions();
  const initialSubSlug = typeof searchParams?.sub === "string" ? searchParams.sub : undefined;

  return (
    <ContactClient
      subServiceOptions={subServiceOptions}
      initialSubSlug={initialSubSlug}
    />
  );
}
