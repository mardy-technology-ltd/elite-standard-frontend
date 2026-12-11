import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSessionAdmin } from '@/lib/auth';
import { servicesData } from '@/lib/mockData';
import { getDefaultCoreSlides } from '@/lib/coreSlides';
import { getFlagshipDomain } from '@/lib/flagshipDomains';

export const dynamic = 'force-dynamic';

export async function GET(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const rawId = decodeURIComponent(params.id || '').trim();
    if (!rawId) {
      return NextResponse.json({ error: 'Service identifier is required' }, { status: 400 });
    }

    const cleanKey = rawId.toLowerCase().replace('-systems', '');
    const slugAliases = Array.from(new Set([rawId.toLowerCase(), cleanKey, `${cleanKey}-systems`]));

    const dbMatches = await prisma.service.findMany({
      where: {
        OR: [
          { id: rawId },
          { slug: { in: slugAliases } },
          { code: rawId.toUpperCase() },
        ],
      },
    });

    const dbCore =
      dbMatches.find((r) => !r.code?.startsWith('ESL-MEP-')) ||
      dbMatches.find((r) => r.id === rawId) ||
      null;

    const mockIndex = servicesData.findIndex(
      (s) =>
        s.id.toLowerCase() === rawId.toLowerCase() ||
        s.slug.toLowerCase() === rawId.toLowerCase() ||
        s.code.toLowerCase() === rawId.toLowerCase() ||
        s.slug.toLowerCase().replace('-systems', '') === cleanKey
    );
    const mockCore = mockIndex >= 0 ? servicesData[mockIndex] : null;

    if (!dbCore && !mockCore) {
      return NextResponse.json({ error: 'Core service not found' }, { status: 404 });
    }

    const resolvedSlug = dbCore?.slug || mockCore!.slug;
    const sliderKey = resolvedSlug.toLowerCase().replace('-systems', '');
    const domainOverview = getFlagshipDomain(sliderKey);

    let gallery: any[] = [];
    try {
      const sliderSetting = await prisma.siteSetting.findUnique({
        where: { key: `category_slider_${sliderKey}` },
      });
      if (sliderSetting?.value) {
        const parsed = JSON.parse(sliderSetting.value);
        if (Array.isArray(parsed)) gallery = parsed;
      }
    } catch {}

    const sectorsObj = (dbCore?.sectors as any) ?? (mockCore?.sectors as any) ?? null;
    if (gallery.length === 0 && Array.isArray(sectorsObj?.gallery)) {
      gallery = sectorsObj.gallery;
    }

    const resolvedTitle = dbCore?.title || domainOverview?.title || mockCore!.title;
    const resolvedSubtitle = dbCore?.subtitle ?? domainOverview?.subtitle ?? mockCore?.subtitle ?? '';
    const resolvedShortDescription =
      dbCore?.shortDescription ?? mockCore?.shortDescription ?? domainOverview?.description ?? '';
    const resolvedFullDescription =
      dbCore?.fullDescription ?? domainOverview?.description ?? mockCore?.fullDescription ?? '';
    const resolvedBannerImage =
      dbCore?.bannerImage || domainOverview?.bannerImage || mockCore?.bannerImage || '';
    const resolvedCode = dbCore?.code || domainOverview?.code || mockCore!.code;

    if (gallery.length === 0) {
      gallery = getDefaultCoreSlides({
        slug: resolvedSlug,
        code: resolvedCode,
        title: resolvedTitle,
        subtitle: resolvedSubtitle,
        shortDescription: resolvedShortDescription,
        fullDescription: resolvedFullDescription,
        bannerImage: resolvedBannerImage,
      });
    }

    const service = {
      id: dbCore?.id || mockCore!.id,
      isDbBacked: Boolean(dbCore),
      slug: resolvedSlug,
      code: resolvedCode,
      category: (dbCore?.category || domainOverview?.category || mockCore!.category || 'mechanical').toLowerCase(),
      title: resolvedTitle,
      subtitle: resolvedSubtitle,
      shortDescription: resolvedShortDescription,
      fullDescription: resolvedFullDescription,
      icon: dbCore?.icon || domainOverview?.icon || mockCore?.icon || 'FaBolt',
      bannerImage: resolvedBannerImage,
      gallery,
      compliance: Array.isArray(dbCore?.compliance) && dbCore.compliance.length > 0
        ? dbCore.compliance
        : mockCore?.compliance?.length
        ? mockCore.compliance
        : domainOverview?.compliance || [],
      problems: Array.isArray(dbCore?.problems)
        ? dbCore.problems
        : mockCore?.problems || [],
      solutions: Array.isArray(dbCore?.solutions)
        ? dbCore.solutions
        : mockCore?.solutions || [],
      scopeOfWork: Array.isArray(dbCore?.scopeOfWork)
        ? dbCore.scopeOfWork
        : mockCore?.scopeOfWork || [],
      subServices:
        dbCore && Array.isArray(dbCore.subServices)
          ? dbCore.subServices
          : mockCore?.subServices || [],
      faqs: Array.isArray(dbCore?.faqs) ? dbCore.faqs : mockCore?.faqs || [],
      sectors: sectorsObj,
      orderIndex:
        typeof dbCore?.orderIndex === 'number'
          ? dbCore.orderIndex
          : mockIndex >= 0
          ? mockIndex
          : 0,
    };

    return NextResponse.json({ success: true, service });
  } catch (error: any) {
    console.error('Fetch core service error:', error);
    return NextResponse.json({ error: error.message || 'Failed to load service' }, { status: 500 });
  }
}

export async function PUT(
  req: Request,
  { params }: { params: { id: string } }
) {
  const admin = await getSessionAdmin();
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = params;
    const data = await req.json();

    if (!data.title || !data.code || !data.category) {
      return NextResponse.json(
        { error: 'Title, Service Code, and Category are required' },
        { status: 400 }
      );
    }

    const code = data.code.trim().toUpperCase();
    const slug = (data.slug || data.title)
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    // Check if code or slug conflicts with another service
    const existing = await prisma.service.findFirst({
      where: {
        id: { not: id },
        OR: [{ slug }, { code }],
      },
    });

    if (existing) {
      return NextResponse.json(
        { error: `Another service with code '${code}' or slug '${slug}' already exists` },
        { status: 409 }
      );
    }

    const updated = await prisma.service.update({
      where: { id },
      data: {
        title: data.title.trim(),
        code,
        slug,
        category: data.category.toLowerCase(),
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
        orderIndex: typeof data.orderIndex === 'number' ? data.orderIndex : 0,
      },
    });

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

    return NextResponse.json({ success: true, service: updated });
  } catch (error: any) {
    console.error('Update service error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: { id: string } }
) {
  const admin = await getSessionAdmin();
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = params;
    await prisma.service.delete({
      where: { id },
    });

    return NextResponse.json({ success: true, message: 'Service deleted' });
  } catch (error: any) {
    console.error('Delete service error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
