import { getClientTestimonials, getClients } from "@/core/actions/clients";
import TestimonialsClient from "@/components/admin/clients/testimonials-client";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Client Testimonials | Admin Rinel Tech",
};

export default async function TestimonialsPage() {
  const [testimonials, clients] = await Promise.all([
    getClientTestimonials(),
    getClients(),
  ]);
  
  return <TestimonialsClient initialTestimonials={testimonials} clients={clients} />;
}
