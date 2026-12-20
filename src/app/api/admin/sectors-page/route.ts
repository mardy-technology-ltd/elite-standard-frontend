import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import prisma from "@/lib/prisma";
import { getSessionAdmin } from "@/lib/auth";
import {
  getDefaultSectorsPageContent,
  getSectorsPageContent,
  normalizeSectorsPageContent,
  SECTOR_PAGE_SETTING_KEY,
} from "@/lib/sectorsPageContent";

export const dynamic = "force-dynamic";

export async function GET() {
  const admin = await getSessionAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const content = await getSectorsPageContent();
    return NextResponse.json({ success: true, content });
  } catch (error: any) {
    console.error("Error fetching sectors page content:", error);
    return NextResponse.json(
      { error: error.message || "Failed to load sectors page content" },
      { status: 500 }
    );
  }
}

export async function PUT(req: Request) {
  const admin = await getSessionAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const content = body?.resetToDefault
      ? getDefaultSectorsPageContent()
      : normalizeSectorsPageContent(body?.content);

    const serialized = JSON.stringify(content);

    await prisma.siteSetting.upsert({
      where: { key: SECTOR_PAGE_SETTING_KEY },
      update: { value: serialized },
      create: { key: SECTOR_PAGE_SETTING_KEY, value: serialized },
    });

    revalidatePath("/sectors");

    return NextResponse.json({ success: true, content });
  } catch (error: any) {
    console.error("Error saving sectors page content:", error);
    return NextResponse.json(
      { error: error.message || "Failed to save sectors page content" },
      { status: 500 }
    );
  }
}
