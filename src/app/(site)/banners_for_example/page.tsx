import type { Metadata } from "next";
import Image from "next/image";

import AnimatedGradient from "@/components/animated-gradient";

export const metadata: Metadata = {
  title: "Примеры баннеров",
  description: "Примеры рекламных баннеров Central ADV.",
  alternates: { canonical: "/banners_for_example" },
  robots: { index: false, follow: false },
};

const BANNERS = [
  { file: "LCP_LADA_Iskra_price_240x400.jpg", alt: "Баннер LADA Iskra" },
  { file: "Ochki_240x400_2.jpg", alt: "Баннер Мой взгляд — очки" },
  { file: "KAR_LADA_Travel_feb_price_240x400.jpg", alt: "Баннер LADA Niva Travel" },
  { file: "240x400_agro_2.jpg", alt: "Баннер AgroSputnik — семечки" },
  { file: "240x400_Frau.jpg", alt: "Баннер Фрау Марта — горошек" },
  { file: "Agro_240x400.jpg", alt: "Баннер AgroSputnik — козинаки" },
  { file: "240kh400_Baisad.jpg", alt: "Баннер Baisad — выиграй технику" },
];

function AdBadge() {
  return (
    <>
      <span className="absolute top-1 left-1 rounded-sm bg-white/80 px-1.5 py-0.5 text-[10px] leading-none text-neutral-600">
        реклама
      </span>
      <span
        aria-hidden
        className="absolute top-1 right-1 rounded-sm bg-white/80 px-1.5 py-0.5 text-[10px] leading-none tracking-widest text-neutral-600"
      >
        •••
      </span>
    </>
  );
}

const Page = () => {
  return (
    <section className="relative isolate mx-2.5 mt-2.5 overflow-hidden rounded-4xl lg:mx-4">
      <AnimatedGradient config={{ preset: "Prism" }} />
      <div className="bg-background/70 absolute inset-0 -z-10" />
      <div className="container py-28 lg:pt-44 lg:pb-32">
        <h1 className="mb-12 text-center text-3xl font-semibold tracking-tight lg:text-5xl">
          Примеры баннеров
        </h1>
        <div className="flex flex-wrap justify-center gap-6">
          {BANNERS.map((banner) => (
            <figure
              key={banner.file}
              className="relative h-[400px] w-[240px] overflow-hidden rounded-sm shadow-xl ring-1 ring-black/10"
            >
              <Image
                src={`/banners/gif/${banner.file}`}
                alt={banner.alt}
                width={240}
                height={400}
                unoptimized
                className="h-full w-full object-cover"
              />
              <AdBadge />
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Page;
