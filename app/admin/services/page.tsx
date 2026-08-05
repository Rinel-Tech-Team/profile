import { getServices, getServiceCategories } from "@/core/actions/services";
import ServicesClient from "@/components/admin/services/services-client";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "All Services | Admin Rinel Tech",
};

export default async function ServicesPage() {
  const [services, categories] = await Promise.all([
    getServices(),
    getServiceCategories()
  ]);
  
  return <ServicesClient initialServices={services} categories={categories} />;
}
