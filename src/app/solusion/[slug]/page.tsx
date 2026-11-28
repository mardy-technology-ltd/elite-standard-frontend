import ServiceDetailPage, { generateMetadata } from "@/app/services/[category]/[slug]/page";

export const revalidate = 60;

interface SolusionPageProps {
  params: {
    slug: string;
  };
}

export async function generateMetadataForSolusion({ params }: SolusionPageProps) {
  return generateMetadata({
    params: {
      category: "",
      slug: params.slug,
    },
  });
}

export { generateMetadataForSolusion as generateMetadata };

export default async function SolusionPage({ params }: SolusionPageProps) {
  return <ServiceDetailPage params={{ category: "", slug: params.slug }} />;
}
