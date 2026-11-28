import SubServiceDetailPage, { generateMetadata } from "@/app/services/[category]/[slug]/[subSlug]/page";

export const revalidate = 60;

interface SolusionSubPageProps {
  params: {
    category: string;
    slug: string;
  };
}

export async function generateMetadataForSolusionSub({ params }: SolusionSubPageProps) {
  return generateMetadata({
    params: {
      category: "",
      slug: params.category,
      subSlug: params.slug,
    },
  });
}

export { generateMetadataForSolusionSub as generateMetadata };

export default async function SolusionSubPage({ params }: SolusionSubPageProps) {
  return (
    <SubServiceDetailPage
      params={{
        category: "",
        slug: params.category,
        subSlug: params.slug,
      }}
    />
  );
}
