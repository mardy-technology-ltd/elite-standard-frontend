import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSessionAdmin } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get('category');
    const search = searchParams.get('search');

    const where: any = {};
    if (category && category !== 'all') {
      where.category = category;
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

    let disabledSlugs: string[] = [];
    let deletedSlugs: string[] = [];
    const categorySliders: Record<string, any[]> = {};
    try {
      const settings = await prisma.siteSetting.findMany({
        where: {
          OR: [
            { key: { in: ['disabled_service_slugs', 'deleted_service_slugs'] } },
            { key: { startsWith: 'category_slider_' } },
          ],
        },
      });
      for (const st of settings) {
        const parsed = st.value ? JSON.parse(st.value) : [];
        if (!Array.isArray(parsed)) continue;
        if (st.key === 'disabled_service_slugs') disabledSlugs = parsed;
        else if (st.key === 'deleted_service_slugs') deletedSlugs = parsed;
        else if (st.key.startsWith('category_slider_')) {
          const sliderKey = st.key.replace('category_slider_', '');
          categorySliders[sliderKey] = parsed;
        }
      }
    } catch {}

    return NextResponse.json({ success: true, services, disabledSlugs, deletedSlugs, categorySliders });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const admin = await getSessionAdmin();
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const data = await req.json();

    if (!data.title || !data.code || !data.category) {
      return NextResponse.json(
        { error: 'Title, Service Code, and Category are required' },
        { status: 400 }
      );
    }

    const id = data.id || `s-${Date.now()}`;
    const slug = (data.slug || data.title)
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    // Check if slug or code already exists
    const existing = await prisma.service.findFirst({
      where: {
        OR: [{ slug }, { code: data.code.trim().toUpperCase() }],
      },
    });

    if (existing) {
      return NextResponse.json(
        { error: 'A service with this Code or Slug already exists.' },
        { status: 400 }
      );
    }

    const count = await prisma.service.count();

    const service = await prisma.service.create({
      data: {
        id,
        slug,
        code: data.code.trim().toUpperCase(),
        category: data.category.toLowerCase(),
        title: data.title.trim(),
        subtitle: data.subtitle || '',
        shortDescription: data.shortDescription || '',
        fullDescription: data.fullDescription || '',
        icon: data.icon || 'FaIndustry',
        bannerImage:
          data.bannerImage ||
          'https://images.unsplash.com/photo-1581092160607-ee22621dd758?q=80&w=1200&auto=format&fit=crop',
        compliance: Array.isArray(data.compliance) ? data.compliance : [],
        problems: Array.isArray(data.problems) ? data.problems : [],
        solutions: Array.isArray(data.solutions) ? data.solutions : [],
        scopeOfWork: Array.isArray(data.scopeOfWork) ? data.scopeOfWork : [],
        subServices: Array.isArray(data.subServices) ? data.subServices : [],
        faqs: Array.isArray(data.faqs) ? data.faqs : [],
        sectors: data.sectors || null,
        orderIndex: typeof data.orderIndex === 'number' ? data.orderIndex : count,
      },
    });

    // Save slider gallery to SiteSetting if provided
    if (Array.isArray(data.gallery)) {
      const cleanKey = slug.replace('-systems', '');
      try {
        await prisma.siteSetting.upsert({
          where: { key: `category_slider_${cleanKey}` },
          update: { value: JSON.stringify(data.gallery) },
          create: { key: `category_slider_${cleanKey}`, value: JSON.stringify(data.gallery) },
        });
      } catch {}
    }

    // Ensure recreated slug is removed from deleted_service_slugs if present
    try {
      const delSetting = await prisma.siteSetting.findUnique({
        where: { key: 'deleted_service_slugs' },
      });
      if (delSetting?.value) {
        const parsed = JSON.parse(delSetting.value);
        if (Array.isArray(parsed) && parsed.some((s: string) => s.toLowerCase() === slug)) {
          const cleaned = parsed.filter((s: string) => s.toLowerCase() !== slug);
          await prisma.siteSetting.update({
            where: { key: 'deleted_service_slugs' },
            data: { value: JSON.stringify(cleaned) },
          });
        }
      }
    } catch {}

    return NextResponse.json({ success: true, service });
  } catch (error: any) {
    console.error('Create service error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  const admin = await getSessionAdmin();
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const data = await req.json();

    // Handle soft-deletion tracking for default baseline Core Services (e.g. hvac)
    if (data.deleteSlug) {
      const slugKey = String(data.deleteSlug).toLowerCase().trim();
      let currentDeleted: string[] = [];
      const existing = await prisma.siteSetting.findUnique({
        where: { key: 'deleted_service_slugs' },
      });
      if (existing?.value) {
        try {
          const parsed = JSON.parse(existing.value);
          if (Array.isArray(parsed)) currentDeleted = parsed;
        } catch {}
      }

      const nextSet = new Set(currentDeleted.map((s) => s.toLowerCase()));
      nextSet.add(slugKey);
      const updatedDeleted = Array.from(nextSet);

      await prisma.siteSetting.upsert({
        where: { key: 'deleted_service_slugs' },
        update: { value: JSON.stringify(updatedDeleted) },
        create: { key: 'deleted_service_slugs', value: JSON.stringify(updatedDeleted) },
      });

      return NextResponse.json({ success: true, deletedSlugs: updatedDeleted });
    }

    // Handle Active/Deactive status toggle for a Core Service or Sub-Service slug
    if (data.toggleSlug && typeof data.isActive === 'boolean') {
      const slugKey = String(data.toggleSlug).toLowerCase().trim();
      let currentDisabled: string[] = [];
      const existing = await prisma.siteSetting.findUnique({
        where: { key: 'disabled_service_slugs' },
      });
      if (existing?.value) {
        try {
          const parsed = JSON.parse(existing.value);
          if (Array.isArray(parsed)) currentDisabled = parsed;
        } catch {}
      }

      const nextSet = new Set(currentDisabled.map((s) => s.toLowerCase()));
      if (data.isActive) {
        nextSet.delete(slugKey);
      } else {
        nextSet.add(slugKey);
      }

      const updatedDisabled = Array.from(nextSet);
      await prisma.siteSetting.upsert({
        where: { key: 'disabled_service_slugs' },
        update: { value: JSON.stringify(updatedDisabled) },
        create: { key: 'disabled_service_slugs', value: JSON.stringify(updatedDisabled) },
      });

      return NextResponse.json({ success: true, disabledSlugs: updatedDisabled });
    }

    const updates: Array<{ id: string; orderIndex: number }> = Array.isArray(data.updates) ? data.updates : [];

    for (const item of updates) {
      if (item.id && typeof item.orderIndex === 'number') {
        await prisma.service.updateMany({
          where: { id: item.id },
          data: { orderIndex: item.orderIndex },
        });
      }
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Batch reorder error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
