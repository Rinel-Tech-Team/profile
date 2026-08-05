import { getServicePackages, getServices } from "@/core/actions/services";
import PackagesClient from "@/components/admin/services/packages-client";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Service Packages | Admin Rinel Tech",
};

export default async function ServicesPackagesPage() {
  const [packages, services] = await Promise.all([
    getServicePackages(),
    getServices()
  ]);
  
  return <PackagesClient initialPackages={packages} services={services} />;
}
