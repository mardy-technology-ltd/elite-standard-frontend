import SubServiceDetailPage, { generateMetadata } from "@/app/services/[category]/[slug]/[subSlug]/page";

export const revalidate = 60;

interface SolusionFullPageProps {
  params: {
    category: string;
    slug: string;
    subSlug: string;
  };
}

export async function generateMetadataForSolusionFull({ params }: SolusionFullPageProps) {
  return generateMetadata({
    params: {
      category: params.category,
      slug: params.slug,
      subSlug: params.subSlug,
    },
  });
}

export { generateMetadataForSolusionFull as generateMetadata };

export default async function SolusionFullPage({ params }: SolusionFullPageProps) {
  return (
    <SubServiceDetailPage
      params={{
        category: params.category,
        slug: params.slug,
        subSlug: params.subSlug,
      }}
    />
  );
}
