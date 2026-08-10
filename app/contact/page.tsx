import { getHomeSettings } from "@/core/actions/home";
import { ContactLandingView } from "@/components/landing/contact-landing-view";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Hubungi Kami | Rinel Tech Nusantara",
  description:
    "Hubungi tim Rinel Tech Nusantara untuk mendiskusikan kebutuhan pengembangan perangkat lunak, arsitektur cloud, dan transformasi digital.",
};

export default async function ContactPage() {
  const publishedSettings = await getHomeSettings("published");

  return <ContactLandingView settings={publishedSettings} />;
}
