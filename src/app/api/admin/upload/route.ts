import { NextResponse } from 'next/server';
import path from 'path';
import prisma from '@/lib/prisma';
import { getSessionAdmin } from '@/lib/auth';
import {
  resolveImageExtension,
  resolveImageMimeType,
  validateImageFile,
} from '@/lib/imageUpload';

export async function POST(req: Request) {
  const admin = await getSessionAdmin();
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    const validationError = validateImageFile({
      name: file.name,
      type: file.type,
      size: file.size,
    });
    if (validationError) {
      return NextResponse.json({ error: validationError }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Clean filename and ensure uniqueness (safe for serverless & URL paths)
    const rawExt = path.extname(file.name);
    const ext = resolveImageExtension(file.name, file.type) || '.jpg';
    const mimeType = resolveImageMimeType(file.name, file.type);
    const cleanBase =
      path
        .basename(file.name, rawExt)
        .toLowerCase()
        .replace(/[^a-z0-9_-]/g, '-')
        .replace(/^-+|-+$/g, '') || 'image';
    const filename = `${cleanBase}-${Date.now()}${ext}`;

    // Persist in PostgreSQL (SiteSetting) so uploads work reliably on read-only serverless hosts like Vercel
    await prisma.siteSetting.upsert({
      where: { key: `media_asset_${filename}` },
      update: {
        value: JSON.stringify({
          mimeType,
          data: buffer.toString('base64'),
        }),
      },
      create: {
        key: `media_asset_${filename}`,
        value: JSON.stringify({
          mimeType,
          data: buffer.toString('base64'),
        }),
      },
    });

    const publicUrl = `/api/uploads/${filename}`;

    return NextResponse.json({
      success: true,
      url: publicUrl,
      filename,
    });
  } catch (error: any) {
    console.error('File upload error:', error);
    return NextResponse.json(
      { error: error?.message || 'Failed to upload image' },
      { status: 500 }
    );
  }
}
