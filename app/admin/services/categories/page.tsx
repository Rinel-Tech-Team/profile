import { getServiceCategories } from "@/core/actions/services";
import ServiceCategoriesClient from "@/components/admin/services/categories-client";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Service Categories | Admin Rinel Tech",
};

export default async function ServiceCategoriesPage() {
  const categories = await getServiceCategories();
  
  return <ServiceCategoriesClient initialCategories={categories} />;
}
