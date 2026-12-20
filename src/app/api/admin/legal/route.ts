import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import prisma from "@/lib/prisma";
import { getSessionAdmin } from "@/lib/auth";
import {
  getDefaultLegalContent,
  getLegalPageContent,
  LEGAL_SETTING_KEYS,
  LegalDocType,
  normalizeLegalContent,
} from "@/lib/legalContent";

export const dynamic = "force-dynamic";

export async function GET() {
  const admin = await getSessionAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const [privacy, terms] = await Promise.all([
      getLegalPageContent("privacy"),
      getLegalPageContent("terms"),
    ]);

    return NextResponse.json({ success: true, privacy, terms });
  } catch (error: any) {
    console.error("Error loading legal pages:", error);
    return NextResponse.json({ error: error.message || "Failed to load legal pages" }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  const admin = await getSessionAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const type: LegalDocType | undefined =
      body?.type === "privacy" || body?.type === "terms" ? body.type : undefined;

    if (!type) {
      return NextResponse.json(
        { error: "Invalid legal document type. Must be 'privacy' or 'terms'." },
        { status: 400 }
      );
    }

    const content = body?.resetToDefault
      ? getDefaultLegalContent(type)
      : normalizeLegalContent(body?.content, type);

    const key = LEGAL_SETTING_KEYS[type];
    const serialized = JSON.stringify(content);

    await prisma.siteSetting.upsert({
      where: { key },
      update: { value: serialized },
      create: { key, value: serialized },
    });

    revalidatePath(type === "privacy" ? "/privacy" : "/terms");

    return NextResponse.json({ success: true, type, content });
  } catch (error: any) {
    console.error("Error saving legal page:", error);
    return NextResponse.json({ error: error.message || "Failed to save legal page" }, { status: 500 });
  }
}
