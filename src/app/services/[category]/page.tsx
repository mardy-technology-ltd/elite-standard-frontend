import { redirect } from "next/navigation";
import ServiceDetailPage, { generateMetadata as generateServiceMetadata } from "@/app/services/[category]/[slug]/page";

export const revalidate = 60;

const PILLAR_CATEGORIES = new Set(["mechanical", "electrical", "plumbing"]);

interface ServiceCategoryOrSlugPageProps {
  params: {
    category: string;
  };
}

export async function generateMetadata({ params }: ServiceCategoryOrSlugPageProps) {
  const key = params.category.toLowerCase();
  if (PILLAR_CATEGORIES.has(key)) {
    const label = key.charAt(0).toUpperCase() + key.slice(1);
    return {
      title: `${label} Engineering Services | Elite Standard Limited`,
      description: `Explore turnkey ${label} MEP engineering solutions by Elite Standard Limited.`,
    };
  }
  return generateServiceMetadata({
    params: {
      category: "",
      slug: params.category,
    },
  });
}

export default async function ServiceCategoryOrSlugPage({ params }: ServiceCategoryOrSlugPageProps) {
  const key = params.category.toLowerCase();
  if (PILLAR_CATEGORIES.has(key)) {
    redirect(`/services?category=${key}`);
  }
  return <ServiceDetailPage params={{ category: "", slug: params.category }} />;
}
