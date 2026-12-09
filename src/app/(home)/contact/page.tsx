import type { Metadata } from "next";

import { ContactHero } from "@/components/contact/contact-hero";
import { ContactOffices } from "@/components/contact/contact-offices";

export const metadata: Metadata = {
  title: "Контакты — Central ADV",
  description:
    "Офисы Central ADV в Санкт-Петербурге, Смоленске и Минске. Телефоны, почта и чат для заявки на рекламную кампанию.",
  alternates: { canonical: "/contact" },
  openGraph: {
    type: "website",
    locale: "ru_RU",
    url: "/contact",
    siteName: "Central ADV",
    title: "Контакты — Central ADV",
  },
};

export default function ContactPage() {
  return (
    <>
      <ContactHero />
      <ContactOffices />
      
    </>
  );
}
