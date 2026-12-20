import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getSessionAdmin } from '@/lib/auth';
import { servicesData } from '@/lib/mockData';
import { getFlagshipDomain } from '@/lib/flagshipDomains';

export async function POST(req: Request) {
  const admin = await getSessionAdmin();
  if (!admin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parentCoreSlug = String(body.parentCoreSlug || '').trim().toLowerCase();
    const rawSub = body.subService;

    if (!parentCoreSlug || !rawSub?.title?.trim()) {
      return NextResponse.json(
        { error: 'Parent Core Service and Sub-Service Title are required.' },
        { status: 400 }
      );
    }

    const cleanSubSlug = (
      rawSub.slug?.trim() ||
      rawSub.title
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
    ).toLowerCase();

    const subEntry = {
      id: rawSub.id || `ss-${parentCoreSlug}-${Date.now()}`,
      slug: cleanSubSlug,
      title: rawSub.title.trim(),
      subtitle: rawSub.subtitle?.trim() || '',
      shortDesc: rawSub.shortDesc?.trim() || '',
      fullDesc: rawSub.fullDesc?.trim() || rawSub.shortDesc?.trim() || '',
      features: Array.isArray(rawSub.features) ? rawSub.features : [],
      image:
        rawSub.image ||
        'https://images.unsplash.com/photo-1581092160607-ee22621dd758?q=80&w=1200&auto=format&fit=crop',
      sliderImages: Array.isArray(rawSub.sliderImages) ? rawSub.sliderImages : [],
      keyActionsSubtitle: rawSub.keyActionsSubtitle,
      keyActions: Array.isArray(rawSub.keyActions) ? rawSub.keyActions : undefined,
      problems: Array.isArray(rawSub.problems) ? rawSub.problems : [],
      solutions: Array.isArray(rawSub.solutions) ? rawSub.solutions : [],
      faqs: Array.isArray(rawSub.faqs) ? rawSub.faqs : [],
      compliance: Array.isArray(rawSub.compliance) ? rawSub.compliance : [],
      brandPartnerIds: Array.isArray(rawSub.brandPartnerIds) ? rawSub.brandPartnerIds : [],
      sectors: rawSub.sectors ?? null,
    };

    const cleanKey = parentCoreSlug.replace('-systems', '');
    const slugAliases = Array.from(new Set([parentCoreSlug, cleanKey, `${cleanKey}-systems`]));

    const dbMatches = await prisma.service.findMany({
      where: {
        OR: [{ slug: { in: slugAliases } }, { code: parentCoreSlug.toUpperCase() }],
      },
    });
    const dbParent =
      dbMatches.find((r) => !r.code?.startsWith('ESL-MEP-')) || dbMatches[0] || null;

    if (dbParent) {
      const existingSubs = Array.isArray(dbParent.subServices)
        ? (dbParent.subServices as any[])
        : [];
      const duplicate = existingSubs.some(
        (s) => String(s?.slug || '').toLowerCase() === cleanSubSlug
      );
      if (duplicate) {
        return NextResponse.json(
          { error: `A sub-service with slug "${cleanSubSlug}" already exists under ${dbParent.code}.` },
          { status: 409 }
        );
      }

      const updated = await prisma.service.update({
        where: { id: dbParent.id },
        data: {
          subServices: [...existingSubs, subEntry],
        },
      });

      return NextResponse.json({ success: true, subService: subEntry, service: updated });
    }

    // Materialize baseline mock Core Service into DB with the newly added Sub-Service
    const mockParent = servicesData.find(
      (s) =>
        s.slug.toLowerCase() === parentCoreSlug ||
        s.code.toLowerCase() === cleanKey ||
        s.slug.toLowerCase().replace('-systems', '') === cleanKey
    );
    const domainInfo = getFlagshipDomain(cleanKey);

    if (!mockParent && !domainInfo) {
      return NextResponse.json(
        { error: 'Selected Parent Core Service could not be found.' },
        { status: 404 }
      );
    }

    const baseSubs = Array.isArray(mockParent?.subServices) ? mockParent!.subServices : [];
    const count = await prisma.service.count();
    const created = await prisma.service.create({
      data: {
        id: mockParent?.id || `s-${cleanKey}-${Date.now()}`,
        slug: mockParent?.slug || cleanKey,
        code: (mockParent?.code || domainInfo!.code).toUpperCase(),
        category: (mockParent?.category || domainInfo!.category || 'mechanical').toLowerCase(),
        title: mockParent?.title || domainInfo!.title,
        subtitle: mockParent?.subtitle || domainInfo?.subtitle || '',
        shortDescription: mockParent?.shortDescription || domainInfo?.description || '',
        fullDescription: mockParent?.fullDescription || domainInfo?.description || '',
        icon: mockParent?.icon || domainInfo?.icon || 'FaIndustry',
        bannerImage:
          mockParent?.bannerImage ||
          domainInfo?.bannerImage ||
          'https://images.unsplash.com/photo-1581092160607-ee22621dd758?q=80&w=1200&auto=format&fit=crop',
        compliance: mockParent?.compliance || domainInfo?.compliance || ['BNBC', 'ASHRAE', 'NFPA'],
        problems: mockParent?.problems || [],
        solutions: mockParent?.solutions || [],
        scopeOfWork: mockParent?.scopeOfWork || [],
        subServices: [...baseSubs, subEntry] as any,
        faqs: (mockParent?.faqs as any) || [],
        sectors: (mockParent?.sectors as any) || null,
        orderIndex: count,
      },
    });

    return NextResponse.json({ success: true, subService: subEntry, service: created });
  } catch (error: any) {
    console.error('Create sub-service error:', error);
    return NextResponse.json(
      { error: error?.message || 'Failed to create sub-service' },
      { status: 500 }
    );
  }
}
