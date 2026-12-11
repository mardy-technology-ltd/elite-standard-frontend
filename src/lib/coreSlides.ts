export interface CoreSlideItem {
  title: string;
  subtitle: string;
  badge: string;
  image: string;
}

const FDPS_SLIDES: CoreSlideItem[] = [
  {
    title: "Automatic Wet Pipe Sprinkler Networks",
    subtitle:
      "UL/FM listed fire pump skids, zone control valves, and quick-response glass bulb sprinklers.",
    badge: "NFPA 13 & BNBC Certified",
    image:
      "https://images.unsplash.com/photo-1581092160607-ee22621dd758?q=80&w=1600&auto=format&fit=crop",
  },
  {
    title: "Clean Agent Fire Suppression (FM200 / Novec)",
    subtitle:
      "Residue-free rapid gaseous extinguishing systems for data centers, battery rooms, and switchgear.",
    badge: "Zero Ozone Depletion",
    image:
      "https://images.unsplash.com/photo-1581094794329-c8112a89af12?q=80&w=1600&auto=format&fit=crop",
  },
];

// Curated realistic engineering slides per flagship service
export const DEFAULT_SLIDES_BY_SERVICE: Record<string, CoreSlideItem[]> = {
  wts: [
    {
      title: "Industrial Effluent Treatment Plant (ETP & ZLD)",
      subtitle:
        "Biological aeration, chemical coagulation & Zero Liquid Discharge systems compliant with DoE Bangladesh.",
      badge: "DoE Compliant • ZLD Technology",
      image:
        "https://images.unsplash.com/photo-1581092160607-ee22621dd758?q=80&w=1600&auto=format&fit=crop",
    },
    {
      title: "Industrial Reverse Osmosis (RO) & Demineralization (DM)",
      subtitle:
        "High-capacity TFC spiral wound membranes and Grundfos high-pressure pumps for boiler feed and process water.",
      badge: "High TDS Reduction • 99% Purity",
      image:
        "https://images.unsplash.com/photo-1500382017468-9049fed747ef?q=80&w=1600&auto=format&fit=crop",
    },
    {
      title: "Sewage Treatment Plants (STP) with MBBR & MBR",
      subtitle:
        "Odor-free, compact biological sewage recycling for cooling towers, flush water, and landscape irrigation.",
      badge: "BNBC & WHO Standards",
      image:
        "https://images.unsplash.com/photo-1542013936693-884638332954?q=80&w=1600&auto=format&fit=crop",
    },
    {
      title: "Iron Removal & Multi-Grade Filtration Skids",
      subtitle:
        "Automatic backwash manganese greensand and activated carbon filtration eliminating iron and heavy turbidity.",
      badge: "Automated Backwash • Zero Scaling",
      image:
        "https://images.unsplash.com/photo-1581094794329-c8112a89af12?q=80&w=1600&auto=format&fit=crop",
    },
  ],
  hvac: [
    {
      title: "Central Chilled Water Plant & Cooling Towers",
      subtitle:
        "Centrifugal & screw chillers with automated VFD pumping and variable primary flow architecture.",
      badge: "ASHRAE 90.1 Compliant",
      image:
        "https://images.unsplash.com/photo-1581094288338-2314dddb7ece?q=80&w=1600&auto=format&fit=crop",
    },
    {
      title: "Variable Refrigerant Flow (VRF / VRV) Systems",
      subtitle:
        "Tropical high-ambient COP multi-split systems with independent zone temperature control.",
      badge: "High Energy Efficiency",
      image:
        "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?q=80&w=1600&auto=format&fit=crop",
    },
    {
      title: "Cleanroom AHU & Precision Climate Control",
      subtitle:
        "ISO Class 5-8 positive airlock HEPA terminal filtration for pharmaceuticals and clean assembly.",
      badge: "GMP & ISO Standard",
      image:
        "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?q=80&w=1600&auto=format&fit=crop",
    },
  ],
  ffps: FDPS_SLIDES,
  fdps: FDPS_SLIDES,
  pdcp: [
    {
      title: "Main LT Switchgear & Distribution Switchboards",
      subtitle:
        "Form-4 type-tested modular busbar power distribution panels up to 4000A with ABB/Schneider ACBs.",
      badge: "IEC 61439 Type Tested",
      image:
        "https://images.unsplash.com/photo-1581092160607-ee22621dd758?q=80&w=1600&auto=format&fit=crop",
    },
    {
      title: "Automatic Power Factor Correction (PFI / APFC) Plant",
      subtitle:
        "Heavy-duty detuned reactor capacitor banks maintaining stable 0.99 power factor without harmonic surges.",
      badge: "0.99 PF Guarantee",
      image:
        "https://images.unsplash.com/photo-1581094794329-c8112a89af12?q=80&w=1600&auto=format&fit=crop",
    },
  ],
};

/**
 * Returns default showcase slides for a Core Service when no custom gallery
 * has been persisted yet, matching what the live Core Service slider renders.
 */
export function getDefaultCoreSlides(service: {
  slug?: string;
  code?: string;
  title?: string;
  subtitle?: string;
  shortDescription?: string;
  fullDescription?: string;
  bannerImage?: string;
}): CoreSlideItem[] {
  const key = (service.slug || service.code || "").toLowerCase().replace("-systems", "");
  if (DEFAULT_SLIDES_BY_SERVICE[key]) {
    return DEFAULT_SLIDES_BY_SERVICE[key].map((slide) => ({ ...slide }));
  }

  return [
    {
      title: service.title || "Engineering Solution",
      subtitle: service.shortDescription || service.subtitle || "",
      badge: `${service.code || "MEP"} Solutions`,
      image: service.bannerImage || "/images/company-info.png",
    },
    {
      title: `${service.title || "Engineering Solution"} - Turnkey Engineering Execution`,
      subtitle:
        service.fullDescription ||
        "Precision MEP engineering conforming to BNBC, NFPA, and international standards.",
      badge: "Turnkey Execution • 24/7 Support",
      image:
        "https://images.unsplash.com/photo-1581092160607-ee22621dd758?q=80&w=1600&auto=format&fit=crop",
    },
  ];
}
