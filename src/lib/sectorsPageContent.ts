import prisma from "@/lib/prisma";

export interface SectorPageItem {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  themeColor: string;
  description: string;
  specs: string[];
  projects: string[];
  standards: string[];
}

export interface SectorsPageContent {
  heroBadge: string;
  heroTitle: string;
  heroSubtitle: string;
  sectors: SectorPageItem[];
  ctaTitle: string;
  ctaDescription: string;
  ctaPrimaryText: string;
  ctaPrimaryHref: string;
  ctaSecondaryText: string;
  ctaSecondaryHref: string;
}

export const SECTOR_PAGE_SETTING_KEY = "sectors_page_content";

export const DEFAULT_SECTORS_PAGE_CONTENT: SectorsPageContent = {
  heroBadge: "MEP Engineering Sectors",
  heroTitle: "Industry Sectors We Serve",
  heroSubtitle:
    "Delivering customized, code-compliant, and energy-efficient Mechanical, Electrical, and Plumbing engineering layouts across Bangladesh.",
  sectors: [
    {
      id: "residential",
      title: "Residential Sector",
      subtitle: "High-Rise Apartments, Condos & Premium Housing Societies",
      icon: "FaHome",
      themeColor: "emerald",
      description:
        "Our residential MEP designs prioritize occupant safety, acoustics (low-noise HVAC solutions), and extreme energy efficiency. We create smart water distribution systems and modular lighting layouts tailored for modern urban living.",
      specs: [
        "Variable Refrigerant Flow (VRF/VRV) centralized cooling with zoned temperature controls.",
        "NFPA Wet Pipe fire sprinklers, hose reels, and addressable smoke detection.",
        "Hydro-pneumatic booster pump water supply to maintain uniform pressure at all floors.",
        "Prepaid power distribution panels and low-resistance earthing grids.",
        "Corrosion-resistant PPR and HDPE plumbing riser networks.",
      ],
      projects: [
        "Premium Condominium towers (Dhaka)",
        "Luxury Villa HVAC and plumbing design",
      ],
      standards: [
        "BNBC (Bangladesh National Building Code)",
        "NFPA 13 (Standard for Sprinkler Systems)",
        "ASHRAE 15 (Refrigeration Safety)",
      ],
    },
    {
      id: "commercial",
      title: "Commercial Sector",
      subtitle: "Corporate Towers, Shopping Malls, Hotels & Public Facilities",
      icon: "FaBuilding",
      themeColor: "blue",
      description:
        "For commercial spaces, Elite Standard Limited designs massive centralized HVAC plants, automated electrical switchgears, and building management networks. We focus on scalability, system redundancy, and 24/7 load-sharing continuity.",
      specs: [
        "Water-cooled Centrifugal Chiller plants, AHUs, and customized duct networks.",
        "Main LT/HT substation switchgears up to 4000A and micro-processor PFI plants (0.99 PF).",
        "High-conductivity copper Busbar Trunking Systems (BBT) for vertical power runs.",
        "Siemens/Schneider Building Management Systems (BMS) with real-time energy telemetry.",
        "Stormwater harvesting networks and rainwater filtration storage setups.",
      ],
      projects: [
        "IFIC Bank Corporate Offices",
        "Padma Bank Building MEP planning",
        "Dhaka Metro Rail (Line 6, CP-3&4) Station Buildings",
      ],
      standards: [
        "ASHRAE 90.1 (Energy Standard for Buildings)",
        "NFPA 72 (National Fire Alarm Code)",
        "IEC / IEEE Substation Standards",
      ],
    },
    {
      id: "industrial",
      title: "Industrial Sector",
      subtitle: "Pharmaceutical Cleanrooms, RMG Factories & Process Utilities",
      icon: "FaIndustry",
      themeColor: "amber",
      description:
        "Industrial environments demand heavy-duty process plumbing, sterile air filtration, and specialized gas distribution manifolds. We build robust systems that comply with strict international regulatory bodies and environmental codes.",
      specs: [
        "ISO Class 5-8 positive-pressure cleanroom AHUs and HEPA filtration arrays.",
        "High-pressure LPG/Natural Gas manifolds and single/multi-stage Regulating Stations.",
        "Biological Effluent Treatment Plants (ETP) and MBBR Sewage Treatment Plants (STP).",
        "FM200, Novec-1230, and CO2 clean agent automatic gas suppression networks.",
        "Industrial Rooftop on-grid Solar PV systems with net-metering approvals.",
      ],
      projects: [
        "Mansons Pharma Cleanroom HVAC",
        "Biotech Associates Utility pipelines",
        "RMG / Textile spinning plants load synchronization grids",
      ],
      standards: [
        "WHO / US FDA Cleanroom Guidelines",
        "SMACNA (Duct Construction Standards)",
        "NFPA 2001 (Clean Agent Fire Suppression)",
        "DoE (Department of Environment) ETP Guidelines",
      ],
    },
  ],
  ctaTitle: "Need Sector-Specific Engineering Consulting?",
  ctaDescription:
    "Our engineering division can draft specialized system designs conforming strictly to your specific industry compliance protocols.",
  ctaPrimaryText: "Get Free Consultation",
  ctaPrimaryHref: "/contact?type=consultation",
  ctaSecondaryText: "Submit BOQ Requirements",
  ctaSecondaryHref: "/contact",
};

export function getDefaultSectorsPageContent(): SectorsPageContent {
  return JSON.parse(JSON.stringify(DEFAULT_SECTORS_PAGE_CONTENT));
}

function slugifySectorId(raw: string, fallbackIdx: number): string {
  const cleaned = raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-|-$/g, "");
  return cleaned || `sector-${fallbackIdx + 1}`;
}

export function normalizeSectorsPageContent(raw: unknown): SectorsPageContent {
  const fallback = getDefaultSectorsPageContent();
  if (!raw || typeof raw !== "object") return fallback;

  const data = raw as Partial<SectorsPageContent>;

  const sectors: SectorPageItem[] = Array.isArray(data.sectors)
    ? data.sectors
        .filter((s) => s && typeof s === "object")
        .map((s, idx) => {
          const title = typeof s.title === "string" ? s.title.trim() : "";
          const rawId = typeof s.id === "string" && s.id.trim() ? s.id : title;
          return {
            id: slugifySectorId(rawId, idx),
            title: title || `Sector ${idx + 1}`,
            subtitle: typeof s.subtitle === "string" ? s.subtitle.trim() : "",
            icon: typeof s.icon === "string" && s.icon.trim() ? s.icon.trim() : "FaBuilding",
            themeColor:
              typeof s.themeColor === "string" && s.themeColor.trim()
                ? s.themeColor.trim()
                : "blue",
            description: typeof s.description === "string" ? s.description.trim() : "",
            specs: Array.isArray(s.specs)
              ? s.specs.map((x) => String(x).trim()).filter(Boolean)
              : [],
            projects: Array.isArray(s.projects)
              ? s.projects.map((x) => String(x).trim()).filter(Boolean)
              : [],
            standards: Array.isArray(s.standards)
              ? s.standards.map((x) => String(x).trim()).filter(Boolean)
              : [],
          };
        })
    : fallback.sectors;

  return {
    heroBadge:
      typeof data.heroBadge === "string" && data.heroBadge.trim()
        ? data.heroBadge.trim()
        : fallback.heroBadge,
    heroTitle:
      typeof data.heroTitle === "string" && data.heroTitle.trim()
        ? data.heroTitle.trim()
        : fallback.heroTitle,
    heroSubtitle:
      typeof data.heroSubtitle === "string"
        ? data.heroSubtitle.trim()
        : fallback.heroSubtitle,
    sectors,
    ctaTitle:
      typeof data.ctaTitle === "string" && data.ctaTitle.trim()
        ? data.ctaTitle.trim()
        : fallback.ctaTitle,
    ctaDescription:
      typeof data.ctaDescription === "string"
        ? data.ctaDescription.trim()
        : fallback.ctaDescription,
    ctaPrimaryText:
      typeof data.ctaPrimaryText === "string" && data.ctaPrimaryText.trim()
        ? data.ctaPrimaryText.trim()
        : fallback.ctaPrimaryText,
    ctaPrimaryHref:
      typeof data.ctaPrimaryHref === "string" && data.ctaPrimaryHref.trim()
        ? data.ctaPrimaryHref.trim()
        : fallback.ctaPrimaryHref,
    ctaSecondaryText:
      typeof data.ctaSecondaryText === "string" && data.ctaSecondaryText.trim()
        ? data.ctaSecondaryText.trim()
        : fallback.ctaSecondaryText,
    ctaSecondaryHref:
      typeof data.ctaSecondaryHref === "string" && data.ctaSecondaryHref.trim()
        ? data.ctaSecondaryHref.trim()
        : fallback.ctaSecondaryHref,
  };
}

export async function getSectorsPageContent(): Promise<SectorsPageContent> {
  try {
    const setting = await prisma.siteSetting.findUnique({
      where: { key: SECTOR_PAGE_SETTING_KEY },
    });
    if (setting?.value) {
      return normalizeSectorsPageContent(JSON.parse(setting.value));
    }
  } catch (err) {
    console.error("Error loading sectors page content:", err);
  }
  return getDefaultSectorsPageContent();
}
