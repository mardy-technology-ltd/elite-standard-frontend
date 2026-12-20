import React from "react";
import { Metadata } from "next";
import LegalDocumentView from "@/components/legal/LegalDocumentView";
import { getLegalPageContent } from "@/lib/legalContent";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Privacy Policy | Elite Standard Limited",
  description: "Learn how Elite Standard Limited handles and protects your personal and corporate information.",
};

export default async function PrivacyPolicyPage() {
  const content = await getLegalPageContent("privacy");
  return <LegalDocumentView type="privacy" content={content} />;
}
