import ServiceDetailPage, { generateMetadata } from "@/app/services/[category]/[slug]/page";

export const revalidate = 60;

interface ServiceDirectPageProps {
  params: {
    slug: string;
  };
}

export async function generateMetadataForDirectService({ params }: ServiceDirectPageProps) {
  return generateMetadata({
    params: {
      category: "",
      slug: params.slug,
    },
  });
}

export { generateMetadataForDirectService as generateMetadata };

export default async function ServiceDirectPage({ params }: ServiceDirectPageProps) {
  return <ServiceDetailPage params={{ category: "", slug: params.slug }} />;
}
