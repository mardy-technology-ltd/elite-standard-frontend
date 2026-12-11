import React from "react";
import { Metadata } from "next";
import { ServiceItem, SubServiceDetail, servicesData } from "@/lib/mockData";
import prisma from "@/lib/prisma";
import SubServiceClient from "@/components/services/SubServiceClient";
import NoServiceAvailable, { getServiceFullName } from "@/components/services/NoServiceAvailable";
import { getFlagshipDomain } from "@/lib/flagshipDomains";
import { resolveBrandPartners } from "@/lib/resolveBrandPartners";

export const revalidate = 60; // Revalidate every 60 seconds (ISR)

interface SubServicePageProps {
  params: {
    category: string;
    slug: string;
    subSlug: string;
  };
}

async function getSubServiceData(parentSlug: string, subSlug: string, category?: string): Promise<{
  service: ServiceItem;
  sub: SubServiceDetail;
} | null> {
  try {
    try {
      const settings = await prisma.siteSetting.findMany({
        where: { key: { in: ["disabled_service_slugs", "deleted_service_slugs"] } },
      });
      const disabledSet = new Set<string>();
      for (const setting of settings) {
        if (setting?.value) {
          const parsed = JSON.parse(setting.value);
          if (Array.isArray(parsed)) {
            parsed.forEach((s: string) => disabledSet.add(String(s).toLowerCase()));
          }
        }
      }
      if (disabledSet.has(subSlug.toLowerCase()) || disabledSet.has(parentSlug.toLowerCase())) {
        return null;
      }
    } catch {}

    const parentFlagship = getFlagshipDomain(parentSlug);

    // 1. Check if the sub-service exists as an individual record in DB
    const dbSubService = await prisma.service.findFirst({
      where: {
        OR: [
          { slug: subSlug },
          { code: subSlug.toUpperCase() },
          { code: `ESL-MEP-${subSlug.toUpperCase()}` },
        ],
      },
    });

    if (dbSubService) {
      let sliderImages: string[] = [];
      if (Array.isArray(dbSubService.subServices) && (dbSubService.subServices as any[]).length > 0) {
        const first = (dbSubService.subServices as any[])[0];
        if (Array.isArray(first?.sliderImages)) {
          sliderImages = first.sliderImages;
        }
      }
      if (sliderImages.length === 0 && dbSubService.bannerImage) {
        sliderImages = [dbSubService.bannerImage];
      }

      const resolvedSubBrands = await resolveBrandPartners(
        (dbSubService.sectors as any)?.brandPartnerIds,
        (dbSubService.sectors as any)?.brandLogos
      );

      const subDetail: SubServiceDetail = {
        id: dbSubService.id,
        slug: dbSubService.slug,
        title: dbSubService.title,
        subtitle: dbSubService.subtitle || undefined,
        shortDesc: dbSubService.shortDescription || dbSubService.subtitle || "",
        fullDesc: dbSubService.fullDescription || dbSubService.shortDescription || "",
        features: Array.isArray(dbSubService.scopeOfWork) ? (dbSubService.scopeOfWork as string[]) : [],
        image: dbSubService.bannerImage || parentFlagship?.bannerImage || "/images/company-info.png",
        sliderImages,
        sliderSlides: Array.isArray((dbSubService.sectors as any)?.sliderSlides)
          ? (dbSubService.sectors as any).sliderSlides
          : undefined,
        keyActionsSubtitle: (dbSubService.sectors as any)?.keyActionsSubtitle,
        keyActions: Array.isArray((dbSubService.sectors as any)?.keyActions)
          ? (dbSubService.sectors as any).keyActions
          : undefined,
        brandLogos: resolvedSubBrands,
      };

      const parentItem: ServiceItem = {
        id: parentFlagship ? `flagship-${parentFlagship.code.toLowerCase()}` : dbSubService.id,
        slug: parentSlug,
        code: parentFlagship?.code || (dbSubService.category ? dbSubService.category.toUpperCase() : "MEP"),
        category: (parentFlagship?.category || dbSubService.category || category || "mechanical") as any,
        compliance: (dbSubService.compliance && dbSubService.compliance.length > 0)
          ? dbSubService.compliance
          : (parentFlagship?.compliance || ["BNBC", "ASHRAE", "NFPA"]),
        title: parentFlagship?.title || `${dbSubService.category?.toUpperCase()} Engineering`,
        subtitle: parentFlagship?.subtitle || "",
        shortDescription: parentFlagship?.description || "",
        fullDescription: parentFlagship?.description || "",
        icon: parentFlagship?.icon || dbSubService.icon || "FaIndustry",
        bannerImage: parentFlagship?.bannerImage || dbSubService.bannerImage || "/images/company-info.png",
        problems: dbSubService.problems || [],
        solutions: dbSubService.solutions || [],
        scopeOfWork: dbSubService.scopeOfWork || [],
        subServices: [subDetail],
        faqs: (dbSubService.faqs as any) || [],
        sectors: (dbSubService.sectors as any) || undefined,
      };

      return { service: parentItem, sub: subDetail };
    }

    // 2. Check if parent flagship service exists in DB and contains subSlug in its subServices array
    const dbParent = await prisma.service.findFirst({
      where: {
        OR: [{ slug: parentSlug }, { code: parentSlug.toUpperCase() }],
      },
    });

    if (dbParent && Array.isArray(dbParent.subServices)) {
      const foundSub = (dbParent.subServices as any[]).find(
        (s) => s.slug === subSlug || s.id === subSlug
      );
      if (foundSub) {
        if (foundSub.status === "DRAFT") {
          return null;
        }
        // Also check if there is a standalone record for this subservice that holds specific faqs / sliderImages
        const standaloneSub = await prisma.service.findFirst({
          where: {
            OR: [
              { slug: subSlug },
              { code: subSlug.toUpperCase() },
              { code: `ESL-MEP-${subSlug.toUpperCase()}` },
              { id: foundSub.id },
            ],
          },
        });

        const effectiveFaqs = (standaloneSub && Array.isArray(standaloneSub.faqs) && standaloneSub.faqs.length > 0)
          ? standaloneSub.faqs
          : (Array.isArray(foundSub.faqs) && foundSub.faqs.length > 0)
          ? foundSub.faqs
          : (Array.isArray(dbParent.faqs) ? dbParent.faqs : []);

        const effectiveProblems = (standaloneSub && Array.isArray(standaloneSub.problems) && standaloneSub.problems.length > 0)
          ? standaloneSub.problems
          : (Array.isArray(foundSub.problems) && foundSub.problems.length > 0)
          ? foundSub.problems
          : (Array.isArray(dbParent.problems) ? dbParent.problems : []);

        const effectiveSolutions = (standaloneSub && Array.isArray(standaloneSub.solutions) && standaloneSub.solutions.length > 0)
          ? standaloneSub.solutions
          : (Array.isArray(foundSub.solutions) && foundSub.solutions.length > 0)
          ? foundSub.solutions
          : (Array.isArray(dbParent.solutions) ? dbParent.solutions : []);

        const effectiveSectors = standaloneSub?.sectors !== undefined
          ? standaloneSub.sectors
          : (foundSub.sectors !== undefined ? foundSub.sectors : dbParent.sectors);

        const effectiveCompliance =
          Array.isArray(foundSub.compliance) && foundSub.compliance.length > 0
            ? foundSub.compliance
            : dbParent.compliance;

        const parentItem: ServiceItem = {
          id: dbParent.id,
          slug: dbParent.slug,
          code: dbParent.code,
          category: (dbParent.category || category || "mechanical") as any,
          compliance: effectiveCompliance,
          title: parentFlagship?.title || dbParent.title,
          subtitle: parentFlagship?.subtitle || dbParent.subtitle || "",
          shortDescription: parentFlagship?.description || dbParent.shortDescription,
          fullDescription: parentFlagship?.description || dbParent.fullDescription,
          icon: parentFlagship?.icon || dbParent.icon,
          bannerImage: parentFlagship?.bannerImage || dbParent.bannerImage,
          problems: effectiveProblems,
          solutions: effectiveSolutions,
          scopeOfWork: dbParent.scopeOfWork,
          subServices: dbParent.subServices as any,
          faqs: (effectiveFaqs as any) || [],
          sectors: (effectiveSectors as any) || undefined,
        };

        const effectiveFeatures = (standaloneSub && Array.isArray(standaloneSub.scopeOfWork) && standaloneSub.scopeOfWork.length > 0)
          ? standaloneSub.scopeOfWork
          : (Array.isArray(foundSub.features) ? foundSub.features : []);

        const effectiveSlider = (standaloneSub && Array.isArray(standaloneSub.subServices) && (standaloneSub.subServices as any[])[0]?.sliderImages)
          ? (standaloneSub.subServices as any[])[0].sliderImages
          : (Array.isArray(foundSub.sliderImages) ? foundSub.sliderImages : (foundSub.image ? [foundSub.image] : []));

        const effectiveSliderSlides =
          standaloneSub && Array.isArray((standaloneSub.sectors as any)?.sliderSlides)
            ? (standaloneSub.sectors as any).sliderSlides
            : Array.isArray((foundSub.sectors as any)?.sliderSlides)
            ? (foundSub.sectors as any).sliderSlides
            : Array.isArray(foundSub.sliderSlides)
            ? foundSub.sliderSlides
            : undefined;

        const selectedPartnerIds =
          standaloneSub && Array.isArray((standaloneSub.sectors as any)?.brandPartnerIds)
            ? (standaloneSub.sectors as any).brandPartnerIds
            : Array.isArray((foundSub.sectors as any)?.brandPartnerIds)
            ? (foundSub.sectors as any).brandPartnerIds
            : Array.isArray(foundSub.brandPartnerIds)
            ? foundSub.brandPartnerIds
            : undefined;

        const legacyBrandLogos =
          standaloneSub && Array.isArray((standaloneSub.sectors as any)?.brandLogos)
            ? (standaloneSub.sectors as any).brandLogos
            : Array.isArray((foundSub.sectors as any)?.brandLogos)
            ? (foundSub.sectors as any).brandLogos
            : Array.isArray(foundSub.brandLogos)
            ? foundSub.brandLogos
            : undefined;

        const effectiveBrandLogos = await resolveBrandPartners(
          selectedPartnerIds,
          legacyBrandLogos
        );

        const enhancedSub: SubServiceDetail = {
          ...foundSub,
          subtitle: standaloneSub?.subtitle || foundSub.subtitle,
          features: effectiveFeatures,
          sliderImages: effectiveSlider,
          sliderSlides: effectiveSliderSlides,
          keyActionsSubtitle:
            (standaloneSub?.sectors as any)?.keyActionsSubtitle ??
            (foundSub.sectors as any)?.keyActionsSubtitle ??
            foundSub.keyActionsSubtitle,
          keyActions: Array.isArray((standaloneSub?.sectors as any)?.keyActions)
            ? (standaloneSub!.sectors as any).keyActions
            : Array.isArray((foundSub.sectors as any)?.keyActions)
            ? (foundSub.sectors as any).keyActions
            : Array.isArray(foundSub.keyActions)
            ? foundSub.keyActions
            : undefined,
          brandLogos: effectiveBrandLogos,
          image: standaloneSub?.bannerImage || foundSub.image,
          shortDesc: standaloneSub?.shortDescription || foundSub.shortDesc,
          fullDesc: standaloneSub?.fullDescription || foundSub.fullDesc,
        };

        return { service: parentItem, sub: enhancedSub };
      }

      // Parent exists in DB and manages its own subServices list: do not resurrect deleted mock subServices
      return null;
    }

    // 3. Fallback to mockData.ts (servicesData) only when parent isn't in DB
    const cleanParentKey = parentSlug.toLowerCase().trim().replace("-systems", "");
    const mockParent = servicesData.find(
      (s) =>
        s.slug?.toLowerCase() === parentSlug.toLowerCase() ||
        s.code?.toLowerCase() === cleanParentKey ||
        s.slug?.toLowerCase().replace("-systems", "") === cleanParentKey
    );

    if (mockParent && Array.isArray(mockParent.subServices)) {
      const foundMockSub = mockParent.subServices.find(
        (s) =>
          s.slug?.toLowerCase() === subSlug.toLowerCase() ||
          s.id?.toLowerCase() === subSlug.toLowerCase() ||
          s.title?.toLowerCase().replace(/[^a-z0-9]+/g, "-") === subSlug.toLowerCase()
      );

      if (foundMockSub) {
        return {
          service: mockParent,
          sub: foundMockSub,
        };
      }
    }

    // 4. Global subService match across all servicesData
    for (const s of servicesData) {
      if (Array.isArray(s.subServices)) {
        const found = s.subServices.find(
          (sub) =>
            sub.slug?.toLowerCase() === subSlug.toLowerCase() ||
            sub.id?.toLowerCase() === subSlug.toLowerCase() ||
            sub.title?.toLowerCase().replace(/[^a-z0-9]+/g, "-") === subSlug.toLowerCase()
        );
        if (found) {
          return { service: s, sub: found };
        }
      }
    }
  } catch (e) {
    console.error("Sub-service lookup error:", e);
  }

  return null;
}

export async function generateMetadata({ params }: SubServicePageProps): Promise<Metadata> {
  const data = await getSubServiceData(params.slug, params.subSlug, params.category);

  if (!data) {
    const fullParent = getServiceFullName(params.slug);
    const subClean = params.subSlug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
    return {
      title: `${subClean} (${fullParent}) - No Service Available | Elite Standard Limited`,
    };
  }

  const { service, sub } = data;

  return {
    title: `${sub.title} | ${service.code} Engineering | Elite Standard Limited`,
    description: `${sub.fullDesc || sub.shortDesc} Provided by Elite Standard Limited, Dhaka, Bangladesh. Built in full compliance with BNBC, NFPA, and ASHRAE codes.`,
    keywords: [
      sub.title,
      `${sub.title} Bangladesh`,
      `${sub.title} Contractor Dhaka`,
      `${service.code} solutions`,
      "Elite Standard Limited MEP",
    ],
    openGraph: {
      title: `${sub.title} | Elite Standard Limited`,
      description: sub.fullDesc || sub.shortDesc,
      images: [sub.image || "/images/company-info.png"],
    },
  };
}

export default async function SubServicePage({ params }: SubServicePageProps) {
  const data = await getSubServiceData(params.slug, params.subSlug, params.category);

  if (!data) {
    return (
      <NoServiceAvailable
        title={params.subSlug}
        slug={`${params.category}/${params.slug}/${params.subSlug}`}
        message="The requested specialized sub-discipline specifications have not been published yet in the system."
      />
    );
  }

  return <SubServiceClient service={data.service} sub={data.sub} />;
}
