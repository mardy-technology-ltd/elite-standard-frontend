import ServiceDetailPage, { generateMetadata as generateServiceMetadata } from "@/app/services/[category]/[slug]/page";

export const revalidate = 60;

interface SolusionCategorySlugPageProps {
  params: {
    category: string;
    slug: string;
  };
}

export async function generateMetadata({ params }: SolusionCategorySlugPageProps) {
  return generateServiceMetadata({
    params: {
      category: params.category,
      slug: params.slug,
    },
  });
}

export default async function SolusionCategorySlugPage({ params }: SolusionCategorySlugPageProps) {
  return (
    <ServiceDetailPage
      params={{
        category: params.category,
        slug: params.slug,
      }}
    />
  );
}
