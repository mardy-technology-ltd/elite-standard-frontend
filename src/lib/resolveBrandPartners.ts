import prisma from "@/lib/prisma";
import { BrandLogoItem } from "@/lib/mockData";

/**
 * Resolves selected ClientReference IDs (and/or legacy inline brandLogos)
 * into display-ready BrandLogoItem[] for Core Service and Sub-Service pages.
 */
export async function resolveBrandPartners(
  partnerIds?: unknown,
  legacyLogos?: unknown
): Promise<BrandLogoItem[] | undefined> {
  const ids = Array.isArray(partnerIds)
    ? partnerIds.map((id) => String(id)).filter(Boolean)
    : [];

  const resolved: BrandLogoItem[] = [];

  if (ids.length > 0) {
    try {
      const dbPartners = await prisma.clientReference.findMany({
        where: {
          id: { in: ids },
          isActive: true,
        },
        orderBy: [{ orderIndex: "asc" }, { createdAt: "asc" }],
      });

      dbPartners.forEach((p) => {
        resolved.push({
          id: p.id,
          name: p.name,
          logo: p.logo,
          type: p.type,
          category: p.category,
          monogram: p.monogram,
        });
      });
    } catch (err) {
      console.error("Failed to resolve brand partner IDs:", err);
    }
  }

  if (Array.isArray(legacyLogos) && legacyLogos.length > 0) {
    legacyLogos.forEach((item: any) => {
      if (item && (item.logo || item.name)) {
        resolved.push({
          id: item.id,
          name: item.name || "",
          logo: item.logo || null,
          type: item.type,
          monogram: item.monogram,
        });
      }
    });
  }

  return resolved.length > 0 ? resolved : undefined;
}
