import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get('category');
    const search = searchParams.get('search');

    const where: any = {};
    if (category && category !== 'all') {
      where.category = category.toLowerCase();
    }
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { code: { contains: search, mode: 'insensitive' } },
        { shortDescription: { contains: search, mode: 'insensitive' } },
      ];
    }

    const services = await prisma.service.findMany({
      where,
      orderBy: [{ orderIndex: 'asc' }, { createdAt: 'desc' }],
    });

    let disabledSet = new Set<string>();
    try {
      const settings = await prisma.siteSetting.findMany({
        where: { key: { in: ['disabled_service_slugs', 'deleted_service_slugs'] } },
      });
      for (const setting of settings) {
        if (setting?.value) {
          const parsed = JSON.parse(setting.value);
          if (Array.isArray(parsed)) {
            parsed.forEach((s: string) => disabledSet.add(String(s).toLowerCase()));
          }
        }
      }
    } catch {}

    const activeServices = services
      .filter((s) => !disabledSet.has((s.slug || '').toLowerCase()))
      .map((s) => ({
        ...s,
        subServices: Array.isArray(s.subServices)
          ? (s.subServices as any[]).filter(
              (sub) =>
                sub?.status !== 'DRAFT' &&
                !disabledSet.has(String(sub?.slug || '').toLowerCase())
            )
          : s.subServices,
      }));

    return NextResponse.json({
      success: true,
      services: activeServices,
      disabledSlugs: Array.from(disabledSet),
    });
  } catch (error: any) {
    console.error('Public services fetch error:', error);
    return NextResponse.json({ success: false, services: [], error: 'Failed to fetch services' }, { status: 500 });
  }
}
