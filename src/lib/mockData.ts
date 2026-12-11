export interface PackageItem {
  capacity: string;
  name: string;
  target: string;
  level: string;
}

export interface BrandLogoItem {
  id?: string;
  name: string;
  logo?: string | null;
  type?: string;
  category?: string;
  monogram?: string | null;
}

export interface KeyActionItem {
  id: string;
  title: string;
  desc: string;
  enabled: boolean;
}

export const DEFAULT_KEY_ACTIONS_SUBTITLE = "From first survey to long-term service.";

export const DEFAULT_SUB_KEY_ACTIONS: KeyActionItem[] = [
  { id: "designing", title: "Designing", desc: "Site, roof and load assessment.", enabled: true },
  { id: "supplying", title: "Supplying", desc: "System sizing, single line diagram and drawings.", enabled: true },
  { id: "installing", title: "Installing", desc: "Inverters, panels, batteries and control panels.", enabled: true },
  { id: "commissioning", title: "Commissioning", desc: "Mounting, wiring and panel installation.", enabled: true },
  { id: "maintaining", title: "Maintaining", desc: "Testing, grid synchronisation and handover.", enabled: true },
  { id: "servicing", title: "Servicing", desc: "Maintenance, monitoring and support.", enabled: true },
];

export function normalizeKeyActions(raw?: any): KeyActionItem[] {
  if (!Array.isArray(raw)) {
    return DEFAULT_SUB_KEY_ACTIONS.map((item) => ({ ...item }));
  }

  return DEFAULT_SUB_KEY_ACTIONS.map((def) => {
    const match = raw.find(
      (item: any) =>
        item &&
        ((item.id && String(item.id).toLowerCase() === def.id) ||
          (item.title && String(item.title).toLowerCase() === def.title.toLowerCase()))
    );
    if (!match) {
      return { ...def, enabled: false };
    }
    return {
      id: def.id,
      title: match.title?.trim() || def.title,
      desc: typeof match.desc === "string" ? match.desc : def.desc,
      enabled: typeof match.enabled === "boolean" ? match.enabled : true,
    };
  });
}

export interface SubServiceDetail {
  id: string;
  slug: string;
  title: string;
  subtitle?: string;
  shortDesc: string;
  fullDesc: string;
  features: string[];
  image: string;
  sliderImages?: string[];
  sliderSlides?: Array<{
    image: string;
    badge?: string;
    title?: string;
    caption?: string;
  }>;
  keyActionsSubtitle?: string;
  keyActions?: KeyActionItem[];
  brandPartnerIds?: string[];
  brandLogos?: BrandLogoItem[];
  packages?: PackageItem[];
}

export interface SectorDetail {
  title: string;
  overview: string;
  features: string[];
}

export interface ServiceItem {
  id: string;
  slug: string;
  code: string;
  category: 'mechanical' | 'electrical' | 'plumbing';
  compliance: string[];
  title: string;
  subtitle: string;
  shortDescription: string;
  fullDescription: string;
  icon: string;
  bannerImage: string;
  problems: string[];
  solutions: string[];
  scopeOfWork: string[];
  subServices: SubServiceDetail[];
  faqs: { question: string; answer: string }[];
  gallery?: Array<{
    title?: string;
    description?: string;
    badge?: string;
    image: string;
  }>;
  brandPartnerIds?: string[];
  brandLogos?: BrandLogoItem[];
  sectors?: {
    residential: SectorDetail;
    commercial: SectorDetail;
    industrial: SectorDetail;
  };
}

export interface CatalogPackage {
  level: string;
  quantity: string;
  range: string;
  vendorPrice?: string;
  resellingPrice?: string;
}

export interface CatalogCategory {
  title: string;
  packages: CatalogPackage[];
}

export interface CatalogData {
  slug: string;
  title: string;
  categories: CatalogCategory[];
}

export interface ProductItem {
  id: string;
  slug: string;
  name: string;
  category: string;
  brand: string;
  description: string;
  specifications: Record<string, string>;
  image: string;
  relatedServiceSlug: string;
}

export interface ProjectItem {
  id: string;
  slug: string;
  title: string;
  category: string;
  subCategory?: string;
  client: string;
  location: string;
  completionDate: string;
  description: string;
  image: string;
  gallery?: { title: string; image: string; category: string }[];
  scope: string[];
  isFeatured?: boolean;
}

export interface BlogItem {
  id: string;
  slug: string;
  title: string;
  category: string;
  author: string;
  publishedAt: string;
  readTime: string;
  summary: string;
  content: string;
  image: string;
}

export interface Framework369Solution {
  code: string;
  categoryKey: 'mechanical' | 'electrical' | 'plumbing';
  title: string;
  subtitle: string;
  compliance: string[];
  gradient: string;
  accentColor: string;
  icon: string;
  servicesCount: number;
}

export interface Framework369Action {
  step: number;
  title: string;
  subtitle: string;
  description: string;
  icon: string;
}

export const framework369Data = {
  badge: 'Integrated 3-6-9 Engineering Framework',
  title: 'Engineering Excellence Powered by 3-6-9 Framework',
  subtitle: 'The Core Brand Philosophy & Operational Methodology of Elite Standard Limited',
  description: 'Our proprietary 3-6-9 operational framework integrates 3 Core Engineering Disciplines, 6 Systematic Execution Actions, and 9 Flagship MEP Services compliant with international standards.',
  solutions: [
    {
      code: 'M',
      categoryKey: 'mechanical',
      title: 'Mechanical Services',
      subtitle: 'HVAC, Fire Protection & Utility Piping',
      compliance: ['BNBC', 'ASHRAE', 'SMACNA', 'NFPA'],
      gradient: 'from-blue-900 via-blue-800 to-indigo-950',
      accentColor: '#3b82f6',
      icon: 'FaCogs',
      servicesCount: 3,
    },
    {
      code: 'E',
      categoryKey: 'electrical',
      title: 'Electrical Services',
      subtitle: 'Switchgear, Automation & Lighting',
      compliance: ['BNBC', 'IEC', 'IEEE', 'NEC'],
      gradient: 'from-slate-900 via-blue-950 to-slate-900',
      accentColor: '#3b82f6',
      icon: 'FaBolt',
      servicesCount: 3,
    },
    {
      code: 'P',
      categoryKey: 'plumbing',
      title: 'Plumbing Services',
      subtitle: 'Water Supply, Treatment & Harvesting',
      compliance: ['BNBC', 'IPC'],
      gradient: 'from-slate-900 via-cyan-950 to-blue-900',
      accentColor: '#06b6d4',
      icon: 'FaWater',
      servicesCount: 3,
    },
  ] as Framework369Solution[],
  actions: [
    { step: 1, title: 'Designing', subtitle: 'CAD / BIM Blueprints', description: 'Precision heat load calculation, single-line diagrams, hydraulic pipe sizing & BIM modeling.', icon: 'FaDraftingCompass' },
    { step: 2, title: 'Installing', subtitle: 'Site Execution', description: 'Compliant electro-mechanical assembly, UL/FM certified fitting, ducting & panel mounting.', icon: 'FaTools' },
    { step: 3, title: 'Commissioning', subtitle: 'System Validation', description: 'Hydrostatic testing, air balancing, thermography, and DQ/IQ/OQ/PQ validation protocol execution.', icon: 'FaCheckCircle' },
    { step: 4, title: 'Maintaining', subtitle: 'Preventive Care', description: 'Scheduled quarterly maintenance, thermal imaging audits & 24/7 SLA monitoring.', icon: 'FaShieldAlt' },
    { step: 5, title: 'Servicing', subtitle: 'Emergency Response', description: 'Rapid fault diagnosis, emergency breakdown response, and component overhauls.', icon: 'FaWrench' },
    { step: 6, title: 'Supplying', subtitle: 'Global OEM Sourcing', description: 'Direct procurement of genuine UL/FM listed components, chillers, VFDs, and switchgear.', icon: 'FaTruck' },
  ] as Framework369Action[],
};

export const servicesData: ServiceItem[] = [
  {
    id: "s1",
    slug: "hvac",
    code: "HVAC",
    category: "mechanical",
    compliance: ["BNBC", "ASHRAE", "SMACNA", "NFPA"],
    title: "Heating, Ventilation & Air Conditioning",
    subtitle: "Industrial & Commercial Climate Control",
    shortDescription: "End-to-end HVAC design, VRF installation, cleanroom ventilation, and energy-efficient ducting systems.",
    fullDescription: "Elite Standard Limited delivers state-of-the-art HVAC systems designed for industrial facilities, commercial towers, and pharmaceutical cleanrooms. Our solutions optimize indoor air quality, thermal comfort, and energy efficiency.",
    icon: "FaSnowflake",
    bannerImage: "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?q=80&w=1200&auto=format&fit=crop",
    problems: [
      "High energy consumption in conventional cooling systems",
      "Uneven temperature distribution and humidity control issues",
      "Inadequate ventilation causing compliance & health risks"
    ],
    solutions: [
      "Custom VRF/VRV system integration with smart thermostats",
      "Precision air handling units (AHU) with HEPA filtration",
      "Automated building management system (BMS) integration"
    ],
    scopeOfWork: [
      "Heat load calculation & psychrometric analysis",
      "Ductwork design & fabrication compliant with SMACNA",
      "Chillers, AHU, FCU installation & commissioning",
      "Cleanroom positive pressure validation"
    ],
    subServices: [
      {
        id: "ss-hvac-1",
        slug: "vrf",
        title: "VRF/VRV Multi-Split Systems",
        shortDesc: "Tropical high-COP outdoor units engineered for variable loads.",
        fullDesc: "Variable Refrigerant Flow (VRF) technology allows individual zone climate control with inverter compressor staging. Ideal for multi-story corporate headquarters, commercial towers, and hotels.",
        features: [
          "Inverter compressor staging up to 64 HP per outdoor modular bank",
          "R-410A / R-32 eco-friendly refrigerant compliance",
          "Individual touch screen thermostat controllers per zone",
          "Centralized Modbus/BACnet BMS gateway interface"
        ],
        image: "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?q=80&w=800&auto=format&fit=crop"
      },
      {
        id: "ss-hvac-2",
        slug: "chillers",
        title: "Chilled Water Plant Setup",
        shortDesc: "Centrifugal chillers, cooling towers & primary/secondary pumps.",
        fullDesc: "High-efficiency central water chilling plants designed for heavy-duty industrial processing plants, textile mills, and mega commercial complexes.",
        features: [
          "Magnetic bearing oil-free centrifugal chillers",
          "Counter-flow induced draft cooling towers with FRP casing",
          "Variable Primary Flow (VPF) pumping automation",
          "Thermal energy storage (TES) integration options"
        ],
        image: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?q=80&w=800&auto=format&fit=crop"
      },
      {
        id: "ss-hvac-3",
        slug: "cleanroom",
        title: "Cleanroom AHU & HEPA Filtration",
        shortDesc: "ISO Class 5-8 sterile air handling & positive pressure regulation.",
        fullDesc: "Specialized cleanroom HVAC engineering for pharmaceutical oral solid dosage (OSD), injectable blocks, biotech labs, and electronics cleanrooms.",
        features: [
          "Terminal H14 HEPA filter modules with 99.995% efficiency",
          "Dehumidification wheel units maintaining <40% RH",
          "Cascading room differential pressure monitoring",
          "DQ, IQ, OQ, PQ validation protocol execution"
        ],
        image: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?q=80&w=800&auto=format&fit=crop"
      },
      {
        id: "ss-hvac-4",
        slug: "precision",
        title: "Data Center Precision AC",
        shortDesc: "N+1 redundant precision cooling for IT server rooms.",
        fullDesc: "Continuous 24/7/365 temperature and humidity stabilization for high-density server racks, telecom switches, and data processing centers.",
        features: [
          "EC fan technology with variable air volume supply",
          "Hot aisle / cold aisle containment containment design",
          "Dual circuit DX & Chilled Water emergency changeover",
          "SNMP remote monitoring & alarm notifications"
        ],
        image: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?q=80&w=800&auto=format&fit=crop"
      }
    ],
    faqs: [
      {
        question: "What types of HVAC systems do you specialize in?",
        answer: "We specialize in VRF/VRV multi-split systems, chilled water systems, rooftop package units, and precision ACs for data centers."
      },
      {
        question: "Do you offer energy audit and retrofit services?",
        answer: "Yes, we perform comprehensive energy audits to upgrade aging HVAC infrastructures with high-COP chillers and inverter technology."
      }
    ],
    sectors: {
      "residential": {
            "title": "Residential Sectors- HVAC",
            "overview": "Elite Standard Limited provides customized Residential HVAC Solutions designed to ensure year-round comfort, energy efficiency, and healthy indoor air quality for homes, apartments, and residential complexes.",
            "features": [
                  "Efficient home cooling and heating solutions",
                  "Energy-saving inverter technology",
                  "Smart thermostat & home automation integration",
                  "Improved indoor air quality & ventilation",
                  "Quiet and low-noise system operation",
                  "Humidity control for healthier living spaces"
            ]
      },
      "commercial": {
            "title": "Commercial Sectors- HVAC",
            "overview": "Elite Standard Limited provides customized HVAC design and installation solutions for commercial buildings such as offices, shopping complexes, hospitals, and educational institutions.",
            "features": [
                  "Precision load calculation and system sizing",
                  "VRF, FCU, Chiller & Split System design",
                  "Ducting, air balancing, and zoning solutions",
                  "Smart thermostat & BMS integration",
                  "Energy-saving inverter technology",
                  "Indoor air quality & humidity control"
            ]
      },
      "industrial": {
            "title": "Industrial Sectors- HVAC",
            "overview": "For industrial and commercial facilities, we deliver heavy-duty HVAC systems engineered to maintain air quality, temperature stability, and ventilation efficiency in demanding manufacturing environments.",
            "features": [
                  "Process cooling and dehumidification systems",
                  "Centralized AHU and exhaust ventilation setup",
                  "Cleanroom & dust-free air solutions (ISO Class 5-8)",
                  "Heat recovery and economizer integration",
                  "High-performance chillers and compressors",
                  "Robust maintenance and monitoring systems"
            ]
      }
}
  },
  {
    id: "s2",
    slug: "fdps",
    code: "FDPS",
    category: "mechanical",
    compliance: ["BNBC", "ASHRAE", "SMACNA", "NFPA"],
    title: "Fire Detection & Protection System",
    subtitle: "NFPA-Compliant Life Safety Systems",
    shortDescription: "Automated fire sprinkler, addressable alarm, hydrant network, and gas suppression engineering.",
    fullDescription: "Protecting infrastructure and personnel with NFPA and BNBC certified fire detection and suppression engineering. We design turnkey active and passive fire safety networks.",
    icon: "FaFireExtinguisher",
    bannerImage: "https://images.unsplash.com/photo-1581094794329-c8112a89af12?q=80&w=1200&auto=format&fit=crop",
    problems: [
      "Non-compliance with national BNBC and international NFPA codes",
      "False alarms disrupting factory operations",
      "Lack of automated gas suppression in high-value server rooms"
    ],
    solutions: [
      "Addressable smoke & heat detector arrays with central control panel",
      "FM200 / Novec 1230 clean agent gas suppression installation",
      "High-pressure fire hydrant & automatic wet pipe sprinkler network"
    ],
    scopeOfWork: [
      "Hydraulic calculation & fire safety risk assessment",
      "UL/FM listed fire pump station installation",
      "Fire alarm voice evacuation integration",
      "Authority inspection & safety certification support"
    ],
    subServices: [
      {
        id: "ss-fdps-1",
        slug: "alarm",
        title: "Addressable Fire Alarm Systems",
        shortDesc: "Central intelligence control panel & multi-sensor smoke detectors.",
        fullDesc: "Intelligent micro-processor fire alarm network with pinpoint location detection, voice evacuation speakers, and automatic emergency door release integration.",
        features: [
          "UL Listed 2 to 8 loop addressable main control panel",
          "Optical smoke, thermal heat, and duct smoke detectors",
          "Emergency voice evacuation & strobe sounder beacons",
          "BMS & elevator auto-homing relay interfaces"
        ],
        image: "https://images.unsplash.com/photo-1581094794329-c8112a89af12?q=80&w=800&auto=format&fit=crop"
      },
      {
        id: "ss-fdps-2",
        slug: "sprinkler",
        title: "Automatic Wet Pipe Sprinklers",
        shortDesc: "UL/FM listed sprinkler heads, alarm valves & flow switches.",
        fullDesc: "Active fire suppression coverage for industrial factories, warehouses, and commercial high-rises engineered to discharge water instantly upon temperature threshold breaches.",
        features: [
          "Pendent, upright, and sidewall 68°C / 79°C glass bulb sprinklers",
          "Wet alarm check valve assembly with water motor gong",
          "Zone control valve stations with tamper switches",
          "NFPA 13 hydraulic pipe sizing calculations"
        ],
        image: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?q=80&w=800&auto=format&fit=crop"
      },
      {
        id: "ss-fdps-3",
        slug: "gas",
        title: "FM200 / Novec Gas Suppression",
        shortDesc: "Clean agent fire suppression for electrical rooms & data vaults.",
        fullDesc: "Waterless gas fire extinguishing systems designed to extinguish electrical fires within 10 seconds without damaging sensitive electronics or equipment.",
        features: [
          "Zero ozone depletion FM-200 (HFC-227ea) / Novec 1230 agent",
          "High-pressure seamless steel cylinders with electrical actuators",
          "Cross-zoned smoke detection for pre-discharge abort control",
          "Room integrity fan test & pressure relief damper setup"
        ],
        image: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?q=80&w=800&auto=format&fit=crop"
      },
      {
        id: "ss-fdps-4",
        slug: "hydrant",
        title: "High-Pressure Hydrant Network",
        shortDesc: "Electric & diesel fire pump skids, hose reels & landing valves.",
        fullDesc: "Heavy-duty outdoor ring main hydrant networks and indoor hose cabinets providing continuous water pressure for firefighter intervention.",
        features: [
          "1000 to 2500 GPM UL/FM listed fire pump sets",
          "Seamless ASTM A53 Schedule 40 red painted steel piping",
          "2-way & 4-way breeching inlet connections (Breeching inlet)",
          "Landing valves, synthetic hoses, and jet/fog nozzles"
        ],
        image: "https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?q=80&w=800&auto=format&fit=crop"
      }
    ],
    faqs: [
      {
        question: "Are your fire protection designs certified by Bangladesh Fire Service?",
        answer: "Yes, all our engineering blueprints adhere strictly to BNBC, NFPA standards, and receive approvals from FSCD."
      }
    ],
    sectors: {
      "residential": {
            "title": "Residential Sectors- FDPS",
            "overview": "Developed for residential buildings, apartments, and housing complexes, this system ensures maximum occupant safety through smart detection, suppression, and alert mechanisms.",
            "features": [
                  "Early fire detection with smoke & heat sensors",
                  "Automatic fire alarm & notification systems",
                  "Fire suppression and protection solutions",
                  "24/7 monitoring and emergency response readiness",
                  "Compliance with residential fire safety standards",
                  "Enhanced life safety and property protection"
            ]
      },
      "commercial": {
            "title": "Commercial Sectors- FDPS",
            "overview": "Developed for commercial buildings, malls, offices, and mixed-use complexes. This system ensures maximum occupant safety through smart detection, suppression, and alert mechanisms integrated within the facility.",
            "features": [
                  "Intelligent smoke & heat detection sensors",
                  "Addressable fire alarm & control panels",
                  "Wet riser, sprinkler, and hydrant networks",
                  "Portable extinguishers and emergency lighting",
                  "Automatic pump operation & water storage design",
                  "Compliance with BNBC, NFPA & international standards"
            ]
      },
      "industrial": {
            "title": "Industrial Sectors- FDPS",
            "overview": "Specially designed for factories, power plants, and production units where hazardous materials or heavy electrical loads exist. Focused on advanced automation, rapid response, and minimal downtime.",
            "features": [
                  "Foam and CO2-based suppression systems",
                  "Heat and flame detector network with auto isolation",
                  "Fire pump room with Jockey, Main & Diesel pump setup",
                  "PLC/SCADA automation for monitoring & alarm control",
                  "Integration with industrial automation and power systems",
                  "Explosion-proof and flameproof rated components"
            ]
      }
}
  },
  {
    id: "s3",
    slug: "guds",
    code: "GUDS",
    category: "mechanical",
    compliance: ["BNBC", "ASHRAE", "SMACNA", "NFPA"],
    title: "Gas & Utility Distribution System",
    subtitle: "Safe Gas & Industrial Utility Pipelines",
    shortDescription: "Turnkey LPG, LNG, natural gas, medical gas, and industrial utility pipeline design and installation.",
    fullDescription: "Elite Standard Limited delivers high-performance Gas & Utility Distribution System (GUDS) solutions for residential, commercial, and industrial sectors, ensuring continuous, safe, and controlled gas and utility flow.",
    icon: "FaBolt",
    bannerImage: "https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?q=80&w=1200&auto=format&fit=crop",
    problems: [
      "Hazardous gas leakages and lack of emergency shutoff automation",
      "Non-compliance with BNBC, NFPA, and national gas safety codes",
      "Pressure drops and flow instability in high-capacity pipelines"
    ],
    solutions: [
      "Smart leak detection, alarm, and automatic ESD shutoff valves",
      "High-pressure pipeline fabrication with automatic gas monitoring dashboard",
      "PLC/SCADA-based automation for multi-point utility distribution"
    ],
    scopeOfWork: [
      "High-pressure pipeline design and certified fabrication",
      "LPG, LNG, medical gas, and vacuum pipeline distribution",
      "Safety interlocking systems and automatic pressure regulation",
      "Regulatory inspection support and safety clearances"
    ],
    subServices: [
      {
        id: "ss-guds-1",
        slug: "residential-gas",
        title: "Residential Gas Networks",
        shortDesc: "Safe and reliable gas distribution networks for apartments.",
        fullDesc: "Custom gas distribution piping for residential complexes, housing developments, and high-rises equipped with modern leak detection and emergency shutoff valves.",
        features: [
          "Safe and reliable gas distribution pipeline layout",
          "Automatic gas leak detection & warning systems",
          "Precision pressure regulators & flow control valves",
          "Compliance with national safety standards"
        ],
        image: "https://images.unsplash.com/photo-1581094794329-c8112a89af12?q=80&w=800&auto=format&fit=crop"
      },
      {
        id: "ss-guds-2",
        slug: "commercial-gas",
        title: "Commercial Gas & Medical Pipelines",
        shortDesc: "Centralized LPG networks and medical gas pipelines.",
        fullDesc: "Advanced gas systems designed for commercial hubs, hotels, restaurants, shopping malls, and medical gas pipeline systems for hospitals.",
        features: [
          "Centralized LPG / Natural Gas distribution networks",
          "Certified medical gas pipelines for hospital wards",
          "Fire-integrated gas safety interlocking & alarm systems",
          "Automatic gas monitoring dashboard (IoT-enabled)"
        ],
        image: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?q=80&w=800&auto=format&fit=crop"
      },
      {
        id: "ss-guds-3",
        slug: "industrial-gas",
        title: "Industrial Gas Distribution",
        shortDesc: "High-pressure pipelines for LNG, LPG, O2, N2 & CO2.",
        fullDesc: "Heavy-duty gas pipeline design and fabrication for processing plants, manufacturing zones, and factories requiring continuous, safe utility distribution.",
        features: [
          "Industrial gas distribution (LNG, LPG, Oxygen, Nitrogen, CO2, Air)",
          "High-pressure pipeline design & certified fabrication",
          "Explosion-proof gas detection and alarm network setup",
          "Emergency shutdown (ESD) systems & safety interlocks"
        ],
        image: "https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?q=80&w=800&auto=format&fit=crop"
      },
      {
        id: "ss-guds-4",
        slug: "utility-automation",
        title: "SCADA/PLC Utility Automation",
        shortDesc: "Automated gas monitoring & utility line integration.",
        fullDesc: "Advanced instrumentation linking manifolds, regulators, and shutoff valves to PLC/SCADA systems for real-time monitoring and control.",
        features: [
          "SCADA/PLC-based gas supply automation & control panels",
          "High-capacity manifolds, regulators, and automatic valve stations",
          "Utility distribution integration (steam, air, vacuum lines)",
          "Real-time pressure, flow, and leakage diagnostic telemetry"
        ],
        image: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?q=80&w=800&auto=format&fit=crop"
      }
    ],
    faqs: [
      {
        question: "What standards do you follow for gas pipeline safety?",
        answer: "We design and install all pipelines in strict compliance with BNBC, NFPA, and international safety codes, incorporating certified ESD valves and leak detection."
      }
    ],
    sectors: {
      "residential": {
            "title": "Residential Sectors- GUDS",
            "overview": "Elite Standard Limited provides customized Gas Utility Distribution System (GUDS) Solutions for residential buildings, apartments, and housing complexes, delivering uninterrupted service and safety.",
            "features": [
                  "Safe and reliable gas distribution network",
                  "Leak detection and emergency shutdown systems",
                  "Pressure regulation and flow control solutions",
                  "Compliance with national gas safety standards",
                  "Low-maintenance and long-lasting infrastructure",
                  "Efficient energy supply for residential applications"
            ]
      },
      "commercial": {
            "title": "Commercial Sectors- GUDS",
            "overview": "Elite Standard Limited provides safe, efficient, and smart Gas & Utility Distribution System (GUDS) solutions tailored for commercial facilities such as hotels, hospitals, restaurants, and shopping malls.",
            "features": [
                  "Centralized gas distribution network (LPG / Natural Gas)",
                  "Medical gas pipeline system for hospitals",
                  "Smart leak detection, alarm & shutoff systems",
                  "Pressure regulators, metering & manifold design",
                  "Fire-integrated gas safety interlocking",
                  "Compliance with BNBC, NFPA & international codes",
                  "Automatic gas monitoring dashboard (IoT-enabled)"
            ]
      },
      "industrial": {
            "title": "Industrial Sectors- GUDS",
            "overview": "Elite Standard Limited delivers high-performance GUDS solutions for industries requiring continuous, safe, and controlled distribution of gas and utilities in manufacturing and processing environments.",
            "features": [
                  "Industrial gas distribution (LNG, LPG, Oxygen, Nitrogen, CO2, Compressed Air)",
                  "High-pressure pipeline design & fabrication",
                  "Explosion-proof gas detection & alarm network",
                  "SCADA/PLC-based gas supply automation",
                  "High-capacity manifolds, regulators & valve stations",
                  "Utility distribution integration (steam, air, vacuum)",
                  "Emergency shutdown (ESD) systems & safety interlocks"
            ]
      }
}
  },
  {
    id: "s4",
    slug: "pdcp",
    code: "PDCP",
    category: "electrical",
    compliance: ["BNBC", "IEC", "IEEE", "NEC"],
    title: "Power Distribution & Control Panel",
    subtitle: "Custom Switchgear & Electrical Panels",
    shortDescription: "LT/HT panels, PFI plants, Motor Control Centers (MCC), and smart power distribution boards.",
    fullDescription: "In-house design and fabrication of type-tested LT panels, HT switchgear, Power Factor Improvement (PFI) plants, and MCC panels with international safety ratings.",
    icon: "FaMicrochip",
    bannerImage: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?q=80&w=1200&auto=format&fit=crop",
    problems: [
      "Low power factor resulting in utility surcharge penalties",
      "Overheating and electrical arc hazards in legacy switchboards",
      "Lack of centralized motor control in automated assembly lines"
    ],
    solutions: [
      "Automatic PFI plants achieving up to 0.99 power factor",
      "Form-4 segmented LT panels with busbar heat shrink sleeves",
      "VFD-integrated smart MCC panels with Modbus communication"
    ],
    scopeOfWork: [
      "Short-circuit thermal analysis & panel drafting",
      "Busbar fabrication & dielectric withstand testing",
      "Relay logic programming & digital metering",
      "On-site installation and thermography testing"
    ],
    subServices: [
      {
        id: "ss-pdcp-renewable",
        slug: "renewable-energy",
        title: "Renewable Energy Power Systems",
        shortDesc: "Sustainable electricity generation and distribution through solar, wind and other renewable sources.",
        fullDesc: "Renewable energy generation and distribution solutions engineered for residential, commercial, and industrial facilities. Complete turnkey EPC covering solar power stations, grid synchronization, and hybrid storage systems.",
        features: [
          "Solar Power Station",
          "Hybrid Solar Power System",
          "Off-Grid Solar System",
          "On-Grid Solar System",
          "Wind & Other Renewable Energy"
        ],
        image: "https://images.unsplash.com/photo-1509391365360-2e959784a276?q=80&w=1200&auto=format&fit=crop"
      },
      {
        id: "ss-pdcp-grid",
        slug: "grid-power-substation",
        title: "Grid Power & Electrical Substation",
        shortDesc: "Reliable power distribution through transformers, switchgear and protection systems.",
        fullDesc: "Grid-connected power distribution and substation solutions. Turnkey High Tension (HT) & Low Tension (LT) substations, vacuum circuit breakers, dry-type transformers, and automatic PFI capacitor banks.",
        features: [
          "Power Distribution System",
          "AC Power Substation",
          "HV / MV / LV Substation",
          "Transformer & Switchgear",
          "PFI Plant & Control Panel"
        ],
        image: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?q=80&w=1200&auto=format&fit=crop"
      },
      {
        id: "ss-pdcp-thermal",
        slug: "thermal-power-generation",
        title: "Thermal & Industrial Power Generation",
        shortDesc: "Reliable power generation using gas, oil, diesel and steam turbine technologies.",
        fullDesc: "Fuel-based power generation and industrial generator solutions designed for continuous base-load and emergency standby power in heavy manufacturing and power plants.",
        features: [
          "Steam Turbine Power Plant",
          "Gas Turbine Power Plant",
          "Industrial Generator & Control System",
          "Gas Generator System",
          "Oil / Diesel Power Plant"
        ],
        image: "https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?q=80&w=1200&auto=format&fit=crop"
      }
    ],
    faqs: [
      {
        question: "What IP ratings do your control panels support?",
        answer: "We build IP54 to IP65 weather-proof and dust-proof enclosures suitable for outdoor or harsh industrial environments."
      }
    ],
    sectors: {
      "residential": {
            "title": "Residential Sectors- PDCP",
            "overview": "Elite Standard Limited delivers advanced Power Distribution & Control Panel (PDCP) Solutions for residential buildings, apartments, and housing complexes, ensuring safe, reliable power management.",
            "features": [
                  "Main LT panel, MDB, SMDB, and DB design & fabrication",
                  "Intelligent monitoring and metering integration",
                  "ATS, AMF, and synchronization systems",
                  "Busbar trunking and power factor correction (PFC) units",
                  "Modular & space-saving electrical panel layouts",
                  "Energy-efficient and fire-rated cabling with load balancing"
            ]
      },
      "commercial": {
            "title": "Commercial Sectors- PDCP",
            "overview": "Elite Standard Limited delivers advanced Power Distribution & Control Panel (PDCP) Solutions for commercial buildings, shopping malls, corporate offices, hotels, and educational institutions.",
            "features": [
                  "Main LT panel, MDB, SMDB, and DB design & fabrication",
                  "Intelligent monitoring and metering integration",
                  "ATS, AMF, and synchronization systems",
                  "Busbar trunking and power factor correction (PFC) units",
                  "Modular & space-saving electrical panel layouts",
                  "Energy-efficient and fire-rated cabling with load balancing"
            ]
      },
      "industrial": {
            "title": "Industrial Sectors- PDCP",
            "overview": "Elite Standard Limited delivers robust and high-performance Power Distribution & Control Panel (PDCP) Solutions for industrial facilities, manufacturing plants, factories, and warehouses.",
            "features": [
                  "MCC (Motor Control Center) and PCC (Power Control Center) panels",
                  "VFD, soft starter, and PLC-based automation control",
                  "Transformer and generator interfacing",
                  "33kV/11kV switchgear installation and commissioning",
                  "Cable tray design, routing, and termination",
                  "Comprehensive testing, earthing, and safety compliance"
            ]
      }
}
  },
  {
    id: "s5",
    slug: "eels",
    code: "EELS",
    category: "electrical",
    compliance: ["BNBC", "IEC", "IEEE", "NEC"],
    title: "Energy-Efficient Lighting Systems",
    subtitle: "Precision Industrial & Architectural Lighting",
    shortDescription: "Substation setup, cable tray routing, lightning protection, and smart LED lighting networks.",
    fullDescription: "Comprehensive electrical engineering including HT substations, transformer installation, earth grounding networks, and energy-saving smart lighting solutions.",
    icon: "FaLightbulb",
    bannerImage: "https://images.unsplash.com/photo-1517420704952-d9f39e95b43e?q=80&w=1200&auto=format&fit=crop",
    problems: [
      "High electricity bills from legacy HID fixtures",
      "Inadequate lightning protection threatening electronic gear",
      "Voltage fluctuations ruining sensitive production equipment"
    ],
    solutions: [
      "High-efficiency industrial LED luminaires with DALI dimming",
      "Early Streamer Emission (ESE) lightning protection systems",
      "Dry-type transformer and AVR stabilization networks"
    ],
    scopeOfWork: [
      "Dialux lighting simulation & illuminance mapping",
      "HT/LT cable laying & underground trenching",
      "Earthing grid resistance testing (<1 Ohm)",
      "Emergency lighting & exit sign network design"
    ],
    subServices: [
      {
        id: "ss-eels-1",
        slug: "bbt",
        title: "Compact Busbar Trunking (BBT)",
        shortDesc: "High-conductivity copper & aluminum BBT distribution.",
        fullDesc: "Modern modular sandwich-type busbar trunking replacing bulky cable bundles in high-rise towers and industrial manufacturing floors.",
        features: [
          "100A to 5000A rated aluminum/copper conductors",
          "Plug-in tap-off boxes with MCCB protection",
          "IP68 cast resin waterproof option for outdoor risers",
          "Low voltage drop & halogen-free insulation"
        ],
        image: "https://images.unsplash.com/photo-1517420704952-d9f39e95b43e?q=80&w=800&auto=format&fit=crop"
      },
      {
        id: "ss-eels-2",
        slug: "lightning",
        title: "ESE Lightning Protection Grid",
        shortDesc: "Early Streamer Emission lightning arrestors & grounding.",
        fullDesc: "Active lightning protection terminals offering extensive protection radius up to 107 meters against direct cloud-to-ground lightning strikes.",
        features: [
          "Stainless steel ESE air terminal (Ionization technology)",
          "Digital lightning strike counters",
          "Copper bonded earth rods & exothermic welding connections",
          "NFC 17-102 international compliance certification"
        ],
        image: "https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?q=80&w=800&auto=format&fit=crop"
      },
      {
        id: "ss-eels-3",
        slug: "led",
        title: "Industrial DALI LED Networks",
        shortDesc: "Smart LED high-bay fixtures with motion & daylight sensors.",
        fullDesc: "Energy-efficient industrial LED luminaires with 160 lm/W efficacy, integrated daylight harvesting sensors, and central DALI dimming control.",
        features: [
          "IP66 / IK10 high-bay LED fixtures for factory floors",
          "DALI-2 protocol centralized lighting management",
          "Occupancy detection & daylight harvesting sensor integration",
          ">50,000 hours L80/B10 operational lifespan"
        ],
        image: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?q=80&w=800&auto=format&fit=crop"
      },
      {
        id: "ss-eels-4",
        slug: "earthing",
        title: "Earthing Grid Resistance Testing",
        shortDesc: "Low-resistance grounding grids protecting personnel & gear.",
        fullDesc: "Complete electrical grounding grid design utilizing copper tape mesh, chemical earthing compounds, and ground resistance testing.",
        features: [
          "Chemical maintenance-free earthing electrodes",
          "Ground resistance measurement maintaining <1.0 Ohm",
          "Equipotential bonding busbars for equipment chassis",
          "Surge protection devices (SPD Class I+II)"
        ],
        image: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?q=80&w=800&auto=format&fit=crop"
      }
    ],
    faqs: [
      {
        question: "Do you supply ESE lightning arrestors?",
        answer: "Yes, we install certified ESE lightning protection systems with coverage radii up to 107 meters."
      }
    ],
    sectors: {
      "residential": {
            "title": "Residential Sectors- EELS",
            "overview": "Elite Standard Limited provides comprehensive Electrical Engineering & Lighting Solutions (EELS) for residential developments, ensuring a safe, comfortable, and energy-efficient living environment.",
            "features": [
                  "Efficient residential power distribution systems",
                  "Modern indoor and outdoor lighting solutions",
                  "Smart home automation and electrical integration",
                  "Energy-saving electrical infrastructure design",
                  "Emergency power backup and lighting systems",
                  "Safe, reliable, and standards-compliant installations"
            ]
      },
      "commercial": {
            "title": "Commercial Sectors- EELS",
            "overview": "Elite Standard Limited offers innovative Electrical Engineering & Lighting Solutions (EELS) for commercial facilities, office buildings, shopping malls, hotels, and hospitals.",
            "features": [
                  "Reliable electrical infrastructure for commercial facilities",
                  "Professional indoor, outdoor, and architectural lighting",
                  "Smart energy monitoring and management systems",
                  "Power backup and emergency lighting solutions",
                  "Enhanced workplace safety and operational reliability",
                  "Compliance with commercial electrical standards"
            ]
      },
      "industrial": {
            "title": "Industrial Sectors- EELS",
            "overview": "Elite Standard Limited delivers specialized Electrical Engineering & Lighting Solutions (EELS) for industrial facilities, manufacturing plants, warehouses, and processing units.",
            "features": [
                  "High-capacity industrial power distribution systems",
                  "Industrial-grade indoor and outdoor lighting solutions",
                  "Motor control, automation, and electrical integration",
                  "Energy-efficient systems for reduced operational costs",
                  "Emergency power and critical load support solutions",
                  "Compliance with industrial safety and electrical standards"
            ]
      }
}
  },
  {
    id: "s6",
    slug: "iba",
    code: "IBA",
    category: "electrical",
    compliance: ["BNBC", "IEC", "IEEE", "NEC"],
    title: "Industrial & Building Automation",
    subtitle: "Smart Factory & BMS Integration",
    shortDescription: "PLC programming, SCADA monitoring, IoT sensors, and centralized facility management systems.",
    fullDescription: "Empowering modern industries with smart automation, real-time sensor tracking, centralized SCADA software, and building management systems (BMS).",
    icon: "FaIndustry",
    bannerImage: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?q=80&w=1200&auto=format&fit=crop",
    problems: [
      "Manual equipment monitoring leading to human error",
      "Unplanned machine breakdowns due to lack of predictive maintenance",
      "Inability to monitor energy consumption across different production lines"
    ],
    solutions: [
      "Siemens / Schneider PLC & HMI automation",
      "Centralized SCADA dashboard for remote telemetry",
      "Smart energy meters linked to cloud analytics"
    ],
    scopeOfWork: [
      "Control philosophy definition & IO listing",
      "PLC code development & HMI graphics design",
      "Field sensor & actuator wiring",
      "System integration and FAT/SAT testing"
    ],
    subServices: [
      {
        id: "ss-iba-1",
        slug: "plc",
        title: "Siemens & Schneider PLC Setup",
        shortDesc: "Programmable Logic Controllers & interactive HMI screens.",
        fullDesc: "Custom PLC control system architecture for industrial processing lines, packaging plants, and material handling conveyors.",
        features: [
          "Siemens S7-1200/1500 & Schneider Modicon M241 PLCs",
          "High-resolution 7\" to 15\" HMI color touchscreens",
          "PID loop control for temperature & pressure regulation",
          "Fail-safe SIL3 emergency stop safety PLC logic"
        ],
        image: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?q=80&w=800&auto=format&fit=crop"
      },
      {
        id: "ss-iba-2",
        slug: "scada",
        title: "Centralized SCADA Telemetry",
        shortDesc: "Real-time remote facility monitoring & trend logging.",
        fullDesc: "Industrial SCADA software solutions aggregating data across factory floors, generating automated alarm logs, and trend analysis charts.",
        features: [
          "WinCC / Wonderware / Ignition SCADA platform configuration",
          "Real-time historical data logging & SQL database export",
          "Automated SMS & Email alarm notifications for critical events",
          "Multi-user role access security"
        ],
        image: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?q=80&w=800&auto=format&fit=crop"
      },
      {
        id: "ss-iba-3",
        slug: "bms",
        title: "Smart BMS Energy Analytics",
        shortDesc: "Automated HVAC, power & utility building management.",
        fullDesc: "Integrated Building Management System (BMS) linking chillers, generators, pumps, and energy meters into a single intelligent platform.",
        features: [
          "BACnet IP & MS/TP open protocol architecture",
          "Optimized start/stop scheduling for HVAC chillers",
          "Energy consumption dashboard tracking kWh per department",
          "Web browser & mobile app access control"
        ],
        image: "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?q=80&w=800&auto=format&fit=crop"
      },
      {
        id: "ss-iba-4",
        slug: "sensors",
        title: "IoT Field Sensors & Actuators",
        shortDesc: "Precision transmitters for temp, humidity & differential pressure.",
        fullDesc: "Calibrated field instruments providing reliable telemetry data to PLC/BMS controllers across demanding industrial environments.",
        features: [
          "4-20mA & 0-10V analog pressure & flow transmitters",
          "Precision Pt100 RTD temperature sensors",
          "Modulated motorized control valves & dampers",
          "Water leak detection cable sensors"
        ],
        image: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?q=80&w=800&auto=format&fit=crop"
      }
    ],
    faqs: [
      {
        question: "Which PLC brands do you support?",
        answer: "We work with leading automation platforms including Siemens S7-1200/1500, Schneider Electric, Mitsubishi, and Omron."
      }
    ],
    sectors: {
      "residential": {
            "title": "Residential Sectors- IBA",
            "overview": "Elite Standard Limited provides intelligent Industrial & Building Automation (IBA) Solutions for residential buildings, apartments, and housing complexes to enhance security and energy efficiency.",
            "features": [
                  "Smart home and building automation systems",
                  "Centralized monitoring and control solutions",
                  "Automated lighting, HVAC, and utility management",
                  "Real-time performance and energy monitoring",
                  "Enhanced safety, security, and convenience",
                  "Optimized energy usage and operational efficiency"
            ]
      },
      "commercial": {
            "title": "Commercial Sectors- IBA",
            "overview": "Elite Standard Limited delivers advanced Instrumentation & Building Automation (IBA) Solutions for commercial facilities, including office buildings, shopping malls, hotels, and hospitals.",
            "features": [
                  "Integrated building management and automation systems (IBMS)",
                  "Centralized monitoring of critical building services",
                  "Automated control of lighting, HVAC, and utilities",
                  "Real-time data acquisition and performance analytics",
                  "Enhanced security, safety, and operational control",
                  "Reduced energy consumption and operating costs"
            ]
      },
      "industrial": {
            "title": "Industrial Sectors- IBA",
            "overview": "Elite Standard Limited delivers intelligent Instrumentation & Building Automation (IBA) Solutions for industrial facilities, enabling efficient process control, real-time monitoring, and seamless automation.",
            "features": [
                  "Advanced industrial process monitoring and control",
                  "PLC, SCADA, and automation system integration",
                  "Real-time data collection and performance analysis",
                  "Automated control of critical industrial operations",
                  "Improved productivity, safety, and process efficiency",
                  "Reduced downtime through intelligent monitoring systems"
            ]
      }
}
  },
  {
    id: "s7",
    slug: "wsds",
    code: "WSDS",
    category: "plumbing",
    compliance: ["BNBC", "IPC"],
    title: "Water Supply & Drainage System",
    subtitle: "Commercial & Industrial Plumbing Engineering",
    shortDescription: "Hydro-pneumatic pumping stations, hot/cold water supply, drainage networks, and stormwater harvest.",
    fullDescription: "Reliable plumbing and drainage engineering for high-rise residential, commercial hubs, and industrial factories, ensuring optimal pressure and hygienic water distribution.",
    icon: "FaShower",
    bannerImage: "https://images.unsplash.com/photo-1542013936693-884638332954?q=80&w=1200&auto=format&fit=crop",
    problems: [
      "Low water pressure on upper floors of multi-story buildings",
      "Frequent pipe corrosion and leakages",
      "Poor rainwater management leading to localized flooding"
    ],
    solutions: [
      "Booster pump sets with variable frequency drives (VFD)",
      "PPR & HDPE corrosion-resistant piping networks",
      "Submersible drainage pump stations with level sensors"
    ],
    scopeOfWork: [
      "Water demand calculation & riser diagram design",
      "Hydro-pneumatic booster system installation",
      "Plumbing fixture piping & backflow prevention",
      "Stormwater drainage and soakwell network"
    ],
    subServices: [
      {
        id: "ss-wsds-1",
        slug: "booster",
        title: "VFD Hydro-Pneumatic Booster Pumps",
        shortDesc: "Constant pressure water booster sets with VFD control.",
        fullDesc: "Triplex and duplex vertical multistage stainless steel pump sets maintaining constant tap pressure regardless of peak demand flow.",
        features: [
          "Grundfos / Lowara vertical multistage pumps",
          "Pressure diaphragm expansion vessels (10 Bar rated)",
          "VFD inverter motor control reducing power use by 40%",
          "Dry-run protection & auto-alternation logic"
        ],
        image: "https://images.unsplash.com/photo-1542013936693-884638332954?q=80&w=800&auto=format&fit=crop"
      },
      {
        id: "ss-wsds-2",
        slug: "piping",
        title: "PPR & HDPE Plumbing Risers",
        shortDesc: "Corrosion-free hot & cold water supply pipe networks.",
        fullDesc: "Fittings and piping fabricated from PN20 PPR and high-density polyethylene (HDPE) welded joints guaranteed against corrosion and scale build-up.",
        features: [
          "Heat-fusion socket welded PPR joints (PN16 / PN20)",
          "Electrofusion welded HDPE underground mains",
          "Thermal insulation jacket for hot water lines",
          "Acoustic insulated PVC soil & waste stacks"
        ],
        image: "https://images.unsplash.com/photo-1581094794329-c8112a89af12?q=80&w=800&auto=format&fit=crop"
      },
      {
        id: "ss-wsds-3",
        slug: "drainage",
        title: "Submersible Drainage Stations",
        shortDesc: "Heavy-duty sump pumps for basement & sewage discharge.",
        fullDesc: "Automatic sump pit drainage systems equipped with cutter impeller pumps, check valves, and high water level alarm floats.",
        features: [
          "Cast iron vortex & cutter impeller pumps",
          "Dual guide rail retrieval system for easy maintenance",
          "Stainless steel level float switches & control panel",
          "Non-return check valves & flexible couplings"
        ],
        image: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?q=80&w=800&auto=format&fit=crop"
      },
      {
        id: "ss-wsds-4",
        slug: "stormwater",
        title: "Stormwater Harvesting Networks",
        shortDesc: "Rainwater collection, filtration & underground recharge.",
        fullDesc: "Eco-friendly rainwater management collecting rooftop run-off through multi-stage sand filters for non-potable reuse and groundwater recharge.",
        features: [
          "Automatic first-flush rainwater diverter valves",
          "Underground Modular rainwater storage cells",
          "Sand & carbon pressure filtration units",
          "Recharge well percolation pits"
        ],
        image: "https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?q=80&w=800&auto=format&fit=crop"
      }
    ],
    faqs: [
      {
        question: "Do you install constant pressure water boosting systems?",
        answer: "Yes, our VFD booster pumps maintain constant pressure across all taps while reducing energy consumption."
      }
    ],
    sectors: {
      "residential": {
            "title": "Residential Sectors- WSDS",
            "overview": "Elite Standard Limited designs and implements Water Supply & Distribution System (WSDS) Solutions that support the daily water demands of modern residential developments with reliability.",
            "features": [
                  "Reliable and uninterrupted water distribution",
                  "Optimized water pressure management systems",
                  "Efficient storage and pumping solutions",
                  "Safe and hygienic water delivery network",
                  "Reduced water loss through smart system design",
                  "Durable and low-maintenance infrastructure"
            ]
      },
      "commercial": {
            "title": "Commercial Sectors- WSDS",
            "overview": "Elite Standard Limited offers complete Water Supply, Drainage, and Sanitary (WSDS) design and installation solutions for commercial spaces such as offices, shopping malls, and hotels.",
            "features": [
                  "Smart water management with automation",
                  "Energy-efficient and eco-friendly design",
                  "Compliance with BNBC & international plumbing codes",
                  "Use of premium-grade PPR, UPVC, and GI materials",
                  "On-site testing and maintenance training"
            ]
      },
      "industrial": {
            "title": "Industrial Sectors- WSDS",
            "overview": "Elite Standard Limited engineers and implements Water Supply & Distribution System (WSDS) Solutions for industrial facilities, manufacturing plants, warehouses, and processing industries.",
            "features": [
                  "High-capacity water supply and recycling systems",
                  "Chemical & process water drainage design",
                  "Compliance with industrial wastewater treatment standards",
                  "Smart automation for water use optimization",
                  "Robust installation for heavy-duty environments"
            ]
      }
}
  },
  {
    id: "s8",
    slug: "wts",
    code: "WTS",
    category: "plumbing",
    compliance: ["BNBC", "IPC"],
    title: "Water Treatment Solutions",
    subtitle: "ETP, STP & WTP Engineering Solutions",
    shortDescription: "Effluent treatment plants (ETP), sewage treatment (STP), and reverse osmosis (RO) purification.",
    fullDescription: "Sustainable environmental engineering offering industrial ETPs, bio-reactor STPs, and RO purification plants to meet strict DoE environmental discharge standards.",
    icon: "FaWater",
    bannerImage: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?q=80&w=1200&auto=format&fit=crop",
    problems: [
      "Strict government Department of Environment (DoE) penalties for untreated discharge",
      "High ground water salinity damaging industrial machinery",
      "Sludge disposal challenges in textile and chemical plants"
    ],
    solutions: [
      "Biological & Chemical ETP with Zero Liquid Discharge (ZLD) option",
      "MBBR / MBR technology compact Sewage Treatment Plants",
      "Industrial RO & De-mineralization (DM) plants"
    ],
    scopeOfWork: [
      "Wastewater sampling & chemical analysis",
      "Civil & electro-mechanical ETP/STP turnkey construction",
      "Dosing pumps, blowers, and membrane installation",
      "Operator training & DoE clearance documentation"
    ],
    subServices: [
      {
        id: "ss-wts-1",
        slug: "irp",
        title: "Iron Removal Plant",
        shortDesc: "High-efficiency Iron Removal Plants for residential and commercial use.",
        fullDesc: "Our Iron Removal Plants are designed to remove excess iron and other impurities from water, providing safe and clean water for all your needs.",
        features: [
          "Effective iron and manganese removal",
          "Durable filtration media",
          "Low maintenance and easy operation",
          "Suitable for both domestic and industrial use"
        ],
        image: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?q=80&w=800&auto=format&fit=crop",
        packages: [
          { capacity: "500 LPH", name: "Iron Removal Plant", target: "Small Family Solution", level: "Level 3" },
          { capacity: "1000 LPH", name: "Iron Removal Plant", target: "Medium Family Solution", level: "Level 3" },
          { capacity: "2000 LPH", name: "Iron Removal Plant", target: "Large Family Solution", level: "Level 3" },
          { capacity: "3000 LPH", name: "Iron Removal Plant", target: "Apartment & Multi-Unit Solution", level: "Level 6" },
          { capacity: "5000 LPH", name: "Iron Removal Plant", target: "Residential Building Solution", level: "Level 6" },
          { capacity: "10,000 LPH", name: "Iron Removal Plant", target: "Office & Commercial Facility Solution", level: "Level 6" },
          { capacity: "20,000 LPH", name: "Iron Removal Plant", target: "Small Industrial Solution", level: "Level 9" },
          { capacity: "30,000 LPH", name: "Iron Removal Plant", target: "Medium Industrial Production Solution", level: "Level 9" },
          { capacity: "50,000 LPH", name: "Iron Removal Plant", target: "Large Industrial Manufacturing Solution", level: "Level 9" }
        ]
      },
      {
        id: "ss-wts-2",
        slug: "ro",
        title: "Reverse Osmosis Plant",
        shortDesc: "Industrial RO plants for boiler feed & drinking water.",
        fullDesc: "High-pressure reverse osmosis plants removing dissolved solids (TDS), heavy metals, and salinity for industrial process water.",
        features: [
          "Dow Filmtec / Toray TFC spiral wound membranes",
          "High-pressure stainless steel Grundfos pumps",
          "Antiscalant dosing & automatic membrane flush cycles",
          "Online TDS & Conductivity monitoring meters"
        ],
        image: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?q=80&w=800&auto=format&fit=crop",
        packages: [
          { capacity: "500 LPD", name: "Reverse Osmosis Plant", target: "Small Family Solution", level: "Level 3" },
          { capacity: "1000 LPD", name: "Reverse Osmosis Plant", target: "Medium Family Solution", level: "Level 3" },
          { capacity: "2000 LPD", name: "Reverse Osmosis Plant", target: "Large Family Solution", level: "Level 3" },
          { capacity: "3000 LPD", name: "Reverse Osmosis Plant", target: "Apartment & Multi-Unit Solution", level: "Level 6" },
          { capacity: "5000 LPD", name: "Reverse Osmosis Plant", target: "Residential Building Solution", level: "Level 6" },
          { capacity: "10,000 LPD", name: "Reverse Osmosis Plant", target: "Office & Commercial Facility Solution", level: "Level 6" },
          { capacity: "20,000 LPD", name: "Reverse Osmosis Plant", target: "Small Industrial Solution", level: "Level 9" },
          { capacity: "30,000 LPD", name: "Reverse Osmosis Plant", target: "Medium Industrial Production Solution", level: "Level 9" },
          { capacity: "50,000 LPD", name: "Reverse Osmosis Plant", target: "Large Industrial Manufacturing Solution", level: "Level 9" }
        ]
      }
    ],
    faqs: [
      {
        question: "Can your ETP achieve Zero Liquid Discharge (ZLD)?",
        answer: "Yes, we integrate evaporators and crystallizers with RO systems for 95%+ water recovery."
      }
    ],
    sectors: {
      "residential": {
            "title": "Residential Sectors- WTS",
            "overview": "Elite Standard Limited engineers and implements Water Treatment Solutions (WTS) for residential buildings, apartments, and individual homes, ensuring safe drinking water.",
            "features": [
                  "Smart water purification with advanced filtration technology",
                  "Energy-efficient and eco-friendly system design",
                  "Compliance with BNBC & international water quality standards",
                  "Use of premium-grade filtration units, RO, UF, and softener systems"
            ]
      },
      "commercial": {
            "title": "Commercial Sectors- WTS",
            "overview": "Elite Standard Limited designs and implements Water Treatment System (WTS) solutions for commercial infrastructures including shopping malls, hotels, restaurants, and corporate offices.",
            "features": [
                  "Smart filtration & purification units",
                  "Energy-efficient RO and softening systems",
                  "Low-maintenance automatic control",
                  "Compliance with BNBC and WHO standards"
            ]
      },
      "industrial": {
            "title": "Industrial Sectors- WTS",
            "overview": "Elite Standard Limited designs and implements Water Treatment System (WTS) solutions for industrial facilities including manufacturing plants, factories, warehouses, and processing industries.",
            "features": [
                  "ETP (Effluent Treatment Plant) & STP (Sewage Treatment Plant)",
                  "Reverse Osmosis (RO) & Demineralization (DM) systems",
                  "Process-specific filtration and pH control",
                  "Wastewater recycling & zero-discharge design"
            ]
      }
}
  },
  {
    id: "s9",
    slug: "rhs",
    code: "RHS",
    category: "plumbing",
    compliance: ["BNBC", "IPC"],
    title: "Rainwater Harvesting Systems",
    subtitle: "Rooftop Solar & Green Power Generation",
    shortDescription: "On-grid rooftop solar PV plants, net metering installation, and industrial solar integration.",
    fullDescription: "Empowering businesses to reduce electricity bills with high-efficiency rooftop solar PV installations, net metering, and clean solar power storage systems.",
    icon: "FaSun",
    bannerImage: "https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?q=80&w=1200&auto=format&fit=crop",
    problems: [
      "Rising utility tariff costs impacting profit margins",
      "Corporate carbon footprint reduction targets",
      "Unused factory rooftop space"
    ],
    solutions: [
      "Tier-1 Mono PERC solar panel arrays with 25-year warranty",
      "High-efficiency string inverters with online monitoring",
      "Net Metering system setup for selling surplus energy back to the grid"
    ],
    scopeOfWork: [
      "Rooftop structural audit & shadow analysis",
      "Solar array mounting & DC/AC cable management",
      "Net meter installation & utility agreement support",
      "Remote monitoring app integration"
    ],
    subServices: [
      {
        id: "ss-rhs-1",
        slug: "solar",
        title: "On-Grid Rooftop Solar PV Plants",
        shortDesc: "Tier-1 Mono PERC solar panel arrays for factories.",
        fullDesc: "Turnkey engineering, procurement, and construction (EPC) of rooftop solar power plants converting idle roof space into clean energy.",
        features: [
          "Tier-1 Jinko / Longi 550W+ N-Type TOPCon solar panels",
          "Aluminum HDG elevated mounting structures (140 km/h wind rated)",
          "DC combiner boxes with surge protection & DC isolators",
          "25-Year performance warranty on solar module output"
        ],
        image: "https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?q=80&w=800&auto=format&fit=crop"
      },
      {
        id: "ss-rhs-2",
        slug: "netmetering",
        title: "Net Metering Setup & Approvals",
        shortDesc: "Bi-directional smart meter & utility grid approvals.",
        fullDesc: "Navigating utility approvals (REB/DPDC/DESCO) to export excess solar electricity during non-production hours and offset monthly bills.",
        features: [
          "Bi-directional 3-Phase smart net meter installation",
          "Utility protection relay testing & safety clearance",
          "Grid interconnection agreement documentation",
          "Automated monthly solar credit tracking"
        ],
        image: "https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?q=80&w=800&auto=format&fit=crop"
      },
      {
        id: "ss-rhs-3",
        slug: "inverters",
        title: "Solar Hybrid Storage Inverters",
        shortDesc: "Huawei / Sungrow string inverters & LiFePO4 battery banks.",
        fullDesc: "Hybrid solar inverters paired with Lithium Iron Phosphate (LiFePO4) energy storage systems providing continuous backup during grid outages.",
        features: [
          "98.6% peak efficiency string inverters (Huawei / Sungrow)",
          "LiFePO4 battery energy storage (6000+ cycle life)",
          "Zero-millisecond UPS emergency load transfer switch",
          "AFCI arc fault protection & IP66 weatherproofing"
        ],
        image: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?q=80&w=800&auto=format&fit=crop"
      },
      {
        id: "ss-rhs-4",
        slug: "monitoring",
        title: "Remote Solar App Monitoring",
        shortDesc: "Real-time generation telemetry & performance monitoring.",
        fullDesc: "Cloud-connected telemetry monitoring daily solar kWh generation, CO2 savings, performance ratio (PR), and automated maintenance alerts.",
        features: [
          "Mobile iOS/Android app & desktop Web portal",
          "String-level current & voltage curve diagnostics",
          "Automated performance ratio (PR) report generation",
          "Remote firmware updates & fault troubleshooting"
        ],
        image: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?q=80&w=800&auto=format&fit=crop"
      }
    ],
    faqs: [
      {
        question: "What is the typical ROI period for rooftop solar in Bangladesh?",
        answer: "With current commercial tariffs, industrial rooftop solar projects typically payback in 3 to 4 years."
      }
    ],
    sectors: {
      "residential": {
            "title": "Residential Sectors- RHS",
            "overview": "Elite Standard Limited designs and implements Rainwater Harvesting System (RHS) solutions for residential buildings, apartments, housing complexes, and individual homes.",
            "features": [
                  "Smart rainwater collection with efficient storage and filtration",
                  "Eco-friendly and sustainable water conservation design",
                  "Compliance with BNBC & environmental management standards",
                  "Use of durable HDPE, PVC, and high-quality filtration components"
            ]
      },
      "commercial": {
            "title": "Commercial Sectors- RHS",
            "overview": "Designed for commercial buildings such as offices, shopping malls, and residential towers, this system focuses on efficient rooftop rainwater collection, purification, and storage for daily non-potable use.",
            "features": [
                  "Rooftop collection with first-flush and filtration unit",
                  "Smart underground or modular tanks for compact installation",
                  "UV purification with automated pump control",
                  "Integration with toilet flushing & landscape irrigation",
                  "Green building and LEED certification support"
            ]
      },
      "industrial": {
            "title": "Industrial Sectors- RHS",
            "overview": "Built for factories, warehouses, and manufacturing zones where high water consumption demands sustainable management, maximizing rainwater recovery and integrating with industrial processes.",
            "features": [
                  "Large ground-level catchment and sedimentation setup",
                  "Multi-stage filtration and sludge removal system",
                  "PLC/SCADA automation for monitoring and control",
                  "Compatible with cooling towers and process water loops",
                  "Ensures compliance with industrial sustainability standards"
            ]
      }
}
  }
];

export const productsData: ProductItem[] = [
  {
    id: "p1",
    slug: "vrf-air-conditioner",
    name: "Industrial VRF Outdoor Unit (64 HP)",
    category: "HVAC Systems",
    brand: "Daikin / Midea",
    description: "High-COP variable refrigerant flow outdoor unit designed for tropical conditions up to 52°C ambient temperature.",
    specifications: {
      "Cooling Capacity": "180 kW",
      "Refrigerant": "R-410A / R-32",
      "COP": "4.65",
      "Power Supply": "380-415V / 3Ph / 50Hz"
    },
    image: "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?q=80&w=600&auto=format&fit=crop",
    relatedServiceSlug: "hvac"
  },
  {
    id: "p2",
    slug: "fire-pump-skid",
    name: "UL/FM Listed Electric Fire Pump Skid",
    category: "Fire Protection",
    brand: "Grundfos / Clarke",
    description: "Complete horizontal split-case fire pump set with electric motor, jockey pump, and automated NFPA-20 control panel.",
    specifications: {
      "Flow Rate": "1000 GPM",
      "Pressure Head": "12 Bar (175 PSI)",
      "Standard": "NFPA 20 / UL-FM Listed",
      "Motor Power": "125 HP"
    },
    image: "https://images.unsplash.com/photo-1581094794329-c8112a89af12?q=80&w=600&auto=format&fit=crop",
    relatedServiceSlug: "fdps"
  },
  {
    id: "p3",
    slug: "lt-switchgear-panel",
    name: "3200A Main LT Switchgear Panel",
    category: "Power Panels",
    brand: "Elite Standard Fabrications",
    description: "Form-4 type tested Low Voltage distribution panel equipped with ABB ACB breakers and digital power analyzer.",
    specifications: {
      "Rated Current": "3200 Amps",
      "Short Circuit Rating": "65 kA for 1 sec",
      "Protection Degree": "IP 54",
      "Enclosure": "2.0mm Electro-galvanized sheet"
    },
    image: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?q=80&w=600&auto=format&fit=crop",
    relatedServiceSlug: "pdcp"
  },
  {
    id: "p4",
    slug: "gas-manifold-station",
    name: "Industrial Gas Manifold & Pressure Regulating Station",
    category: "Utility Systems",
    brand: "Elite Standard Fabrications",
    description: "High-capacity gas manifold system equipped with automatic changeover regulators, pressure transmitters, and emergency shutdown interlocks.",
    specifications: {
      "Capacity": "500 m3/hr",
      "Design Pressure": "16 Bar",
      "Control System": "PLC Auto-changeover",
      "Interlock": "ESD Fire Integrated"
    },
    image: "https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?q=80&w=600&auto=format&fit=crop",
    relatedServiceSlug: "guds"
  }
];

export const projectsData: ProjectItem[] = [
  {
    id: "proj4",
    slug: "dhaka-metro-rail-mep",
    title: "Dhaka Mass Rapid Transit Development Project - DMRTDP Line 6 (CP-3&4)",
    category: "Plumbing",
    client: "Dhaka Mass Transit Company Limited (DMTC)",
    location: "Dhaka, Bangladesh",
    completionDate: "June 2026",
    description: "Design, instrumentation, utility management, and Rainwater Harvesting Systems (RHS) installation for station infrastructure and depots across CP-3 and CP-4.",
    image: "/images/projects/metro-rail/IBAESL.png",
    gallery: [
      { title: "Building Automation & Instrumentation (IBA 1)", image: "/images/projects/metro-rail/IBAESL.png", category: "IBA" },
      { title: "IBA Control Panel & Field Instrumentation (IBA 2)", image: "/images/projects/metro-rail/IBA 2 ESL.png", category: "IBA" },
      { title: "IBA Substation & Depot Control (IBA 3)", image: "/images/projects/metro-rail/IBA 3ESL.png", category: "IBA" },
      { title: "Rainwater Harvesting System Network (RHS 1)", image: "/images/projects/metro-rail/RHSESL.png", category: "RHS" },
      { title: "RHS Pumping Station & Underground Piping (RHS 2)", image: "/images/projects/metro-rail/RHS 2ESL.png", category: "RHS" },
      { title: "RHS Filtration & Storage Installation (RHS 3)", image: "/images/projects/metro-rail/RHS 3ESL.png", category: "RHS" },
    ],
    scope: [
      "Building Automation & Instrumentation (IBA Designing)",
      "Station Rainwater Harvesting Systems (RHS Servicing)",
      "High-pressure utility drainage & depot integration"
    ]
  },
  {
    id: "proj1",
    slug: "pharmaceutical-cleanroom-hvac",
    title: "Square Pharmaceuticals Cleanroom HVAC & MEP Setup",
    category: "Mechanical",
    client: "Square Pharmaceuticals Ltd.",
    location: "Gazipur, Bangladesh",
    completionDate: "November 2025",
    description: "Turnkey Class 10,000 cleanroom HVAC installation, positive pressure regulation, and chilled water network for sterile manufacturing block.",
    image: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?q=80&w=800&auto=format&fit=crop",
    scope: [
      "1200 TR Centrifugal Chiller Plant",
      "HEPA Air Handler Units (AHU) with ISO 7 classification",
      "BMS monitoring for temperature & differential pressure"
    ]
  },
  {
    id: "proj2",
    slug: "garments-fire-protection-system",
    title: "Apex Spinning & Textiles Fire Safety Upgrade",
    category: "Mechanical",
    client: "Apex Group",
    location: "Shafipur, Kaliakoir",
    completionDate: "August 2025",
    description: "Comprehensive NFPA 13 sprinkler deployment, 1500 GPM fire pump house, and addressable smoke detector system for 400,000 sq.ft floor area.",
    image: "https://images.unsplash.com/photo-1581094794329-c8112a89af12?q=80&w=800&auto=format&fit=crop",
    scope: [
      "UL-Listed Electric & Diesel Fire Pump Skid",
      "4,200 Automatic Fire Sprinklers",
      "FSCD Safety Clearance Certification"
    ]
  },
  {
    id: "proj3",
    slug: "commercial-tower-power-distribution",
    title: "Dhaka Financial Tower 11kV Substation & LT Panels",
    category: "Electrical",
    client: "National Properties Ltd.",
    location: "Gulshan-2, Dhaka",
    completionDate: "January 2026",
    description: "Supply and commissioning of 2.5 MVA oil-immersed transformer, 4000A LT main panel, busbar trunking system (BBT), and PFI plant.",
    image: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?q=80&w=800&auto=format&fit=crop",
    scope: [
      "2.5 MVA Transformer & HT Vacuum Circuit Breaker",
      "4000A Compact Copper Busbar Trunking",
      "Automatic PFI Plant with 0.99 PF achievement"
    ]
  },
  {
    id: "proj5",
    slug: "padma-bank-datacenter-mep",
    title: "Padma Bank Head Office Data Center Infrastructure",
    category: "Electrical",
    client: "Padma Bank Limited",
    location: "Motijheel C/A, Dhaka",
    completionDate: "May 2025",
    description: "Precision cooling, dual redundant UPS power distribution, FM-200 clean agent fire suppression, and environmental telemetry for Tier-III banking data center.",
    image: "https://images.unsplash.com/photo-1544724569-5f546fd6f2b5?q=80&w=800&auto=format&fit=crop",
    scope: [
      "Dual 60kVA Online UPS Redundancy",
      "In-Row Precision Air Conditioning (PAC)",
      "FM-200 Automatic Fire Suppression Skid"
    ]
  },
  {
    id: "proj6",
    slug: "aarong-flagship-vrf-mep",
    title: "Aarong Flagship Megastore Central HVAC & Fire Protection",
    category: "Mechanical",
    client: "Aarong (BRAC Enterprise)",
    location: "Uttara Sector 3, Dhaka",
    completionDate: "September 2025",
    description: "450 HP VRF multi-split climate installation, duct air balancing, wet-pipe sprinkler alarm check valves, and emergency egress ventilation.",
    image: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?q=80&w=800&auto=format&fit=crop",
    scope: [
      "450 HP Tropical Inverter VRF Units",
      "NFPA 13 Wet Sprinkler & Hydrant Line",
      "Centralized BACnet BMS Smart Scheduling"
    ]
  },
  {
    id: "proj7",
    slug: "mist-engineering-research-lab",
    title: "MIST High-Voltage Power Substation & Hydraulic Lab",
    category: "Plumbing",
    client: "Military Institute of Science and Technology (MIST)",
    location: "Mirpur Cantonment, Dhaka",
    completionDate: "February 2026",
    description: "Complete MEP contracting for advanced engineering laboratory, including 11kV substation, compressed air network, and multi-grade water treatment plant.",
    image: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?q=80&w=800&auto=format&fit=crop",
    scope: [
      "11kV Substation & Synchronization Switchgear",
      "10,000 LPH Multi-Grade Water Treatment Plant",
      "Compressor Air Loop & Lab Gas Distribution"
    ]
  },
  {
    id: "proj8",
    slug: "sonargaon-university-campus-hvac",
    title: "Sonargaon University Permanent Campus Central HVAC & Utility",
    category: "Mechanical",
    client: "Sonargaon University",
    location: "Tejgaon, Dhaka",
    completionDate: "October 2025",
    description: "Energy-efficient centralized VRF climate system, acoustic duct attenuators, fresh air ventilation, and high-capacity electrical distribution.",
    image: "https://images.unsplash.com/photo-1621905251189-08b45d6a269e?q=80&w=800&auto=format&fit=crop",
    scope: [
      "Multi-Zone Variable Refrigerant Flow (VRF)",
      "Acoustic Treated Air Distribution Ducts",
      "Main LT Distribution Switchboard Panels"
    ]
  },
  {
    id: "proj9",
    slug: "mansons-pharma-sterile-cleanroom",
    title: "Mansons Pharma Sterile Cleanroom Class 10,000 MEP Setup",
    category: "Mechanical",
    client: "Mansons Pharma Ltd.",
    location: "BSCIC Industrial Estate, Tongi",
    completionDate: "December 2025",
    description: "Turnkey GMP-compliant pharmaceutical cleanroom MEP execution with HEPA terminal filters, positive airlocks, and RO/EDI purified water piping.",
    image: "https://images.unsplash.com/photo-1542013936693-884638332954?q=80&w=800&auto=format&fit=crop",
    scope: [
      "Class 10,000 / ISO 7 Sterile Cleanroom HVAC",
      "Double-Pass Reverse Osmosis (RO) Plant",
      "SS316L Orbital Welded Pure Water Distribution"
    ]
  }
];

export const blogsData: BlogItem[] = [
  {
    id: "b1",
    slug: "bms-energy-saving-guide-2026",
    title: "How Building Automation (BMS) Reduces Industrial Electricity Bills by 25%",
    category: "Automation & HVAC",
    author: "Engr. Mahmudul Hasan",
    publishedAt: "February 10, 2026",
    readTime: "5 min read",
    summary: "Discover how intelligent sensors, PLC control, and scheduled chiller staging drastically cut power waste in commercial facilities.",
    content: "Modern industrial facilities consume up to 60% of their electrical energy on HVAC chilled water plants and motor drives...",
    image: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?q=80&w=800&auto=format&fit=crop"
  },
  {
    id: "b2",
    slug: "nfpa-fire-safety-compliance-bangladesh",
    title: "Understanding BNBC & NFPA Standards for Factory Fire Safety Clearance",
    category: "Fire Safety",
    author: "Engr. Farhana Ahmed",
    publishedAt: "January 28, 2026",
    readTime: "7 min read",
    summary: "A practical guide to passing Bangladesh Fire Service inspections and implementing UL-listed active fire protection systems.",
    content: "Fire safety is not merely a legal requirement; it is the cornerstone of workforce safety and brand reputation...",
    image: "https://images.unsplash.com/photo-1581094794329-c8112a89af12?q=80&w=800&auto=format&fit=crop"
  }
];

export const catalogDataList: CatalogData[] = [
  {
    slug: "iron-removal-plant",
    title: "Iron Removal Plant",
    categories: [
      {
        title: "Residential Water Treatment Solutions",
        packages: [
          { level: "Level 3", quantity: "500 LPH", range: "Small Family Solution" },
          { level: "Level 6", quantity: "1000 LPH", range: "Medium Family Solution" },
          { level: "Level 9", quantity: "2000 LPH", range: "Large Family Solution" }
        ]
      },
      {
        title: "Commercial Water Treatment Solutions",
        packages: [
          { level: "Level 3", quantity: "3000 LPH", range: "Apartment & Multi-Unit Solution" },
          { level: "Level 6", quantity: "5000 LPH", range: "Residential Building Solution" },
          { level: "Level 9", quantity: "10,000 LPH", range: "Office & Commercial Facility Solution" }
        ]
      },
      {
        title: "Industrial Water Treatment Solutions",
        packages: [
          { level: "Level 3", quantity: "20,000 LPH", range: "Small Industrial Solution" },
          { level: "Level 6", quantity: "30,000 LPH", range: "Medium Industrial Production Solution" },
          { level: "Level 9", quantity: "50,000+ LPH", range: "Large Industrial Manufacturing Solution" }
        ]
      }
    ]
  },
  {
    slug: "ro-system",
    title: "RO System",
    categories: [
      {
        title: "Residential Water Treatment Solutions",
        packages: [
          { level: "Level 3", quantity: "75-500 LPD", range: "Small Family Solution" },
          { level: "Level 6", quantity: "1000 LPD", range: "Medium Family Solution" },
          { level: "Level 9", quantity: "2000 LPD", range: "Large Family Solution" }
        ]
      },
      {
        title: "Commercial Water Treatment Solutions",
        packages: [
          { level: "Level 3", quantity: "3000 LPD", range: "Residential Building Solution" },
          { level: "Level 6", quantity: "5000 LPD", range: "Apartment & Multi-Unit Solution" },
          { level: "Level 9", quantity: "10,000 LPD", range: "Office & Commercial Facility Solution" }
        ]
      },
      {
        title: "Industrial Water Treatment Solutions",
        packages: [
          { level: "Level 3", quantity: "20,000 LPD", range: "Small Industrial Solution" },
          { level: "Level 6", quantity: "30,000 LPD", range: "Medium Industrial Production Solution" },
          { level: "Level 9", quantity: "50,000+ LPD", range: "Large Industrial Manufacturing Solution" }
        ]
      }
    ]
  },
  {
    slug: "vrf-climate",
    title: "VRF/VRV Tropical Multi-Split Systems",
    categories: [
      {
        title: "Residential & Luxury Villa Climate Solutions",
        packages: [
          { level: "Level 3", quantity: "4 - 6 HP", range: "Luxury Apartment & Duplex Living" },
          { level: "Level 6", quantity: "8 - 10 HP", range: "Multi-Zone Villa & Penthouse" },
          { level: "Level 9", quantity: "12 - 16 HP", range: "Premium Residential Compound" }
        ]
      },
      {
        title: "Commercial & Office Climate Solutions",
        packages: [
          { level: "Level 3", quantity: "18 - 24 HP", range: "Boutique Office & Clinic Facility" },
          { level: "Level 6", quantity: "28 - 36 HP", range: "Corporate Office Floor System" },
          { level: "Level 9", quantity: "40 - 48 HP", range: "Multi-Story Commercial Building" }
        ]
      },
      {
        title: "Industrial & Hospitality Climate Solutions",
        packages: [
          { level: "Level 3", quantity: "50 - 54 HP", range: "Cleanroom & Pharmaceutical AHU Integration" },
          { level: "Level 6", quantity: "56 - 60 HP", range: "Hotel & Conference Center Bank" },
          { level: "Level 9", quantity: "64+ HP Modular Bank", range: "Mega Industrial Plant & Logistics Hub" }
        ]
      }
    ]
  },
  {
    slug: "fire-pump-skid",
    title: "UL/FM Certified Fire Pump Skids",
    categories: [
      {
        title: "Residential & Commercial Building Packages",
        packages: [
          { level: "Level 3", quantity: "250 - 500 GPM", range: "Low-Rise Residential & Small Retail" },
          { level: "Level 6", quantity: "750 GPM", range: "Mid-Rise Commercial Tower" },
          { level: "Level 9", quantity: "1000 GPM", range: "High-Rise Commercial Complex" }
        ]
      },
      {
        title: "Industrial & Manufacturing Fire Stations",
        packages: [
          { level: "Level 3", quantity: "1250 - 1500 GPM", range: "Garments, Textile & Light Factory" },
          { level: "Level 6", quantity: "1750 - 2000 GPM", range: "Heavy Industrial Manufacturing Facility" },
          { level: "Level 9", quantity: "2500+ GPM Packaged Skid", range: "Chemical, Refinery & Mega Logistics Depot" }
        ]
      }
    ]
  },
  {
    slug: "lt-switchgear",
    title: "Form-4 Type Tested LT Switchgear Panels",
    categories: [
      {
        title: "Commercial Sub-Distribution Boards",
        packages: [
          { level: "Level 3", quantity: "250A - 630A", range: "Commercial Floor Sub-Distribution" },
          { level: "Level 6", quantity: "800A - 1250A", range: "Medium Commercial Facility Main Board" },
          { level: "Level 9", quantity: "1600A", range: "Corporate Headquarters Power Incomer" }
        ]
      },
      {
        title: "Industrial & High-Capacity Main LT Switchboards",
        packages: [
          { level: "Level 3", quantity: "2000A - 2500A", range: "Factory Main LT Panel with Automatic PFI" },
          { level: "Level 6", quantity: "3200A", range: "Heavy Industrial Process Plant Switchboard" },
          { level: "Level 9", quantity: "4000A Form-4B", range: "Grid Substation & High-Capacity Industrial Main" }
        ]
      }
    ]
  }
];
