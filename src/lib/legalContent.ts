import prisma from "@/lib/prisma";

export type LegalDocType = "privacy" | "terms";

export interface LegalSectionItem {
  id: string;
  heading: string;
  content: string;
  bullets: string[];
}

export interface LegalContactBox {
  enabled: boolean;
  companyName: string;
  address: string;
  email: string;
  phone: string;
}

export interface LegalPageContent {
  title: string;
  lastUpdated: string;
  intro: string;
  sections: LegalSectionItem[];
  contactBox?: LegalContactBox;
}

export const LEGAL_SETTING_KEYS: Record<LegalDocType, string> = {
  privacy: "legal_privacy_policy",
  terms: "legal_terms_of_service",
};

export const DEFAULT_PRIVACY_POLICY: LegalPageContent = {
  title: "Privacy Policy",
  lastUpdated: "August 29, 2026",
  intro:
    "At Elite Standard Limited, accessible from our corporate website, one of our main priorities is the privacy of our visitors. This Privacy Policy document contains types of information that is collected and recorded by Elite Standard Limited and how we use it.",
  sections: [
    {
      id: "privacy-1",
      heading: "1. Information We Collect",
      content:
        "If you request a quotation or contact us directly, we may receive additional information about you such as your name, corporate email address, phone number, company name, project specifics, and the contents of any message or attachments you may send us.",
      bullets: [],
    },
    {
      id: "privacy-2",
      heading: "2. How We Use Your Information",
      content: "We use the information we collect in various ways, including to:",
      bullets: [
        "Provide, operate, and maintain our engineering B2B services.",
        "Improve, personalize, and expand our digital portal capabilities.",
        "Understand and analyze how visitors interact with our project portfolio.",
        "Develop new products, services, features, and engineering solutions.",
        "Communicate with you to provide BOQ estimation quotes and updates.",
      ],
    },
    {
      id: "privacy-3",
      heading: "3. Data Protection and Safety Compliance",
      content:
        "All personal and corporate information shared through our quotation portal is stored securely. We take appropriate technical security measures to prevent unauthorized access, alteration, disclosure, or destruction of your data.",
      bullets: [],
    },
    {
      id: "privacy-4",
      heading: "4. Contact Us",
      content:
        "If you have any questions or require more information about our Privacy Policy, do not hesitate to contact us at:",
      bullets: [],
    },
  ],
  contactBox: {
    enabled: true,
    companyName: "Elite Standard Limited",
    address: "Amtola, Dhaka-1216, Bangladesh",
    email: "elitestandardlimited@gmail.com",
    phone: "+880 1313-663311",
  },
};

export const DEFAULT_TERMS_OF_SERVICE: LegalPageContent = {
  title: "Terms of Service",
  lastUpdated: "August 29, 2026",
  intro:
    "Welcome to Elite Standard Limited. By accessing or using our website and B2B quotation services, you agree to be bound by these Terms of Service. If you disagree with any part of these terms, please do not access our services.",
  sections: [
    {
      id: "terms-1",
      heading: "1. B2B Quotations and Proposals",
      content:
        "Any Bill of Quantities (BOQ) or proposal estimates generated through our online portal are draft approximations based on client-provided details. Formal commercial contracts, project timelines, and legally binding engineering covenants require signed physical agreements.",
      bullets: [],
    },
    {
      id: "terms-2",
      heading: "2. Intellectual Property",
      content:
        "All engineering designs, blueprints, diagrams, and CAD/BIM schemas showcased on this site are the intellectual property of Elite Standard Limited unless stated otherwise. Unauthorized duplication or commercial use without prior written consent is strictly prohibited.",
      bullets: [],
    },
    {
      id: "terms-3",
      heading: "3. Limitation of Liability",
      content:
        "Elite Standard Limited is not liable for any structural, mechanical, or electrical issues arising from decisions made solely based on the general informational content of this website. All active field deployments are verified and certified separately by our licensed engineers.",
      bullets: [],
    },
    {
      id: "terms-4",
      heading: "4. Modifications to Services",
      content:
        "We reserve the right to modify, suspend, or discontinue any aspect of our website catalog or online estimation forms at any time without notice.",
      bullets: [],
    },
    {
      id: "terms-5",
      heading: "5. Governing Law",
      content:
        "These Terms of Service shall be governed by and construed in accordance with the laws of the People's Republic of Bangladesh.",
      bullets: [],
    },
  ],
  contactBox: {
    enabled: false,
    companyName: "Elite Standard Limited",
    address: "Amtola, Dhaka-1216, Bangladesh",
    email: "elitestandardlimited@gmail.com",
    phone: "+880 1313-663311",
  },
};

export function getDefaultLegalContent(type: LegalDocType): LegalPageContent {
  const source = type === "privacy" ? DEFAULT_PRIVACY_POLICY : DEFAULT_TERMS_OF_SERVICE;
  return JSON.parse(JSON.stringify(source));
}

export function normalizeLegalContent(raw: unknown, type: LegalDocType): LegalPageContent {
  const fallback = getDefaultLegalContent(type);
  if (!raw || typeof raw !== "object") return fallback;

  const data = raw as Partial<LegalPageContent>;
  const sections = Array.isArray(data.sections)
    ? data.sections
        .filter((s) => s && typeof s === "object")
        .map((s, idx) => ({
          id: typeof s.id === "string" && s.id.trim() ? s.id.trim() : `${type}-${idx + 1}`,
          heading: typeof s.heading === "string" ? s.heading.trim() : "",
          content: typeof s.content === "string" ? s.content.trim() : "",
          bullets: Array.isArray(s.bullets)
            ? s.bullets.map((b) => String(b).trim()).filter(Boolean)
            : [],
        }))
        .filter((s) => s.heading || s.content || s.bullets.length > 0)
    : fallback.sections;

  const rawBox = data.contactBox;
  const contactBox: LegalContactBox | undefined =
    rawBox && typeof rawBox === "object"
      ? {
          enabled: Boolean(rawBox.enabled),
          companyName: typeof rawBox.companyName === "string" ? rawBox.companyName.trim() : "",
          address: typeof rawBox.address === "string" ? rawBox.address.trim() : "",
          email: typeof rawBox.email === "string" ? rawBox.email.trim() : "",
          phone: typeof rawBox.phone === "string" ? rawBox.phone.trim() : "",
        }
      : fallback.contactBox;

  return {
    title: typeof data.title === "string" && data.title.trim() ? data.title.trim() : fallback.title,
    lastUpdated:
      typeof data.lastUpdated === "string" && data.lastUpdated.trim()
        ? data.lastUpdated.trim()
        : fallback.lastUpdated,
    intro: typeof data.intro === "string" ? data.intro.trim() : fallback.intro,
    sections,
    contactBox,
  };
}

export async function getLegalPageContent(type: LegalDocType): Promise<LegalPageContent> {
  const key = LEGAL_SETTING_KEYS[type];
  try {
    const setting = await prisma.siteSetting.findUnique({ where: { key } });
    if (setting?.value) {
      return normalizeLegalContent(JSON.parse(setting.value), type);
    }
  } catch (err) {
    console.error(`Error loading ${type} legal content:`, err);
  }
  return getDefaultLegalContent(type);
}
