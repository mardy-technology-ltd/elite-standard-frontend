import SubServiceDetailPage, {
  generateMetadata as generateSubServiceMetadata,
} from "@/app/services/[category]/[slug]/[subSlug]/page";

export const revalidate = 60;

interface SolusionFullPageProps {
  params: {
    category: string;
    slug: string;
    subSlug: string;
  };
}

export async function generateMetadata({ params }: SolusionFullPageProps) {
  return generateSubServiceMetadata({
    params: {
      category: params.category,
      slug: params.slug,
      subSlug: params.subSlug,
    },
  });
}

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
