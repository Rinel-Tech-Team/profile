import { getServiceFaqs, getServices } from "@/core/actions/services";
import ServiceFaqsClient from "@/components/admin/services/faqs-client";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Service FAQs | Admin Rinel Tech",
};

export default async function ServiceFaqsPage() {
  const [faqs, services] = await Promise.all([
    getServiceFaqs(),
    getServices()
  ]);
  
  return <ServiceFaqsClient initialFaqs={faqs} services={services} />;
}
