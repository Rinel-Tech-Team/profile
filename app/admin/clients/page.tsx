import { getClients, getClientIndustries } from "@/core/actions/clients";
import ClientsClient from "@/components/admin/clients/clients-client";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Clients | Admin Rinel Tech",
};

export default async function ClientsPage() {
  const [clients, industries] = await Promise.all([
    getClients(),
    getClientIndustries()
  ]);
  
  return <ClientsClient initialClients={clients} industries={industries} />;
}
