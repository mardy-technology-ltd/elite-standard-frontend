import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { resolveImageMimeType } from '@/lib/imageUpload';

export const dynamic = 'force-dynamic';

export async function GET(
  _req: Request,
  { params }: { params: { filename: string } }
) {
  try {
    const filename = decodeURIComponent(params.filename || '').trim();
    if (!filename || !/^[a-zA-Z0-9._-]+$/.test(filename)) {
      return NextResponse.json({ error: 'Invalid filename' }, { status: 400 });
    }

    const record = await prisma.siteSetting.findUnique({
      where: { key: `media_asset_${filename}` },
    });

    if (!record?.value) {
      return NextResponse.json({ error: 'Image not found' }, { status: 404 });
    }

    const parsed = JSON.parse(record.value) as { mimeType?: string; data?: string };
    if (!parsed?.data) {
      return NextResponse.json({ error: 'Corrupt image payload' }, { status: 404 });
    }

    const buffer = Buffer.from(parsed.data, 'base64');
    const contentType = parsed.mimeType || resolveImageMimeType(filename);

    const headers: Record<string, string> = {
      'Content-Type': contentType,
      'Content-Length': String(buffer.length),
      'Cache-Control': 'public, max-age=31536000, immutable',
    };

    if (contentType === 'image/svg+xml') {
      headers['Content-Security-Policy'] = 'sandbox';
    }

    return new NextResponse(buffer, { status: 200, headers });
  } catch (error: any) {
    console.error('Serve uploaded image error:', error);
    return NextResponse.json({ error: 'Failed to load image' }, { status: 500 });
  }
}
