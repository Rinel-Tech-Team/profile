import { getClientIndustries } from "@/core/actions/clients";
import IndustriesClient from "@/components/admin/clients/industries-client";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Client Industries | Admin Rinel Tech",
};

export default async function IndustriesPage() {
  const industries = await getClientIndustries();
  return <IndustriesClient initialIndustries={industries} />;
}
