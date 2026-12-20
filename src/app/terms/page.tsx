import React from "react";
import { Metadata } from "next";
import LegalDocumentView from "@/components/legal/LegalDocumentView";
import { getLegalPageContent } from "@/lib/legalContent";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Terms of Service | Elite Standard Limited",
  description: "Read the Terms of Service for using Elite Standard Limited's engineering and B2B services.",
};

export default async function TermsOfServicePage() {
  const content = await getLegalPageContent("terms");
  return <LegalDocumentView type="terms" content={content} />;
}
