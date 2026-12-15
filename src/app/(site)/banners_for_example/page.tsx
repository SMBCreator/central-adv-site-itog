import type { Metadata } from "next";
import Image from "next/image";
import type { ReactNode } from "react";

import { Background } from "@/components/background";
import { ThemedGridBackdrop } from "@/components/blocks/themed-grid-backdrop";

export const metadata: Metadata = {
  title: "Примеры баннеров",
  description: "Примеры рекламных баннеров Central ADV.",
  alternates: { canonical: "/banners_for_example" },
  robots: { index: false, follow: false },
};

const HTML5_BANNERS = [
  { dir: "banners_1", file: "index_240x400.html" },
  { dir: "banners_3", file: "index_240x400.html" },
  { dir: "banners_4", file: "index_240x400_DV360.html" },
  { dir: "banners_5", file: "index_240x400.html" },
  { dir: "banners_6", file: "index_240x400_yandex.html" },
  { dir: "banners_7", file: "index_240x400.html" },
  { dir: "banners_8", file: "index_240x400.html" },
  { dir: "banners_9", file: "index_240x400.html" },
];

const GIF_BANNERS = [
  { file: "LCP_LADA_Iskra_price_240x400.gif", alt: "Баннер LADA Iskra" },
  { file: "Ochki_240x400_2.gif", alt: "Баннер Мой взгляд — очки" },
  { file: "KAR_LADA_Travel_feb_price_240x400.gif", alt: "Баннер LADA Niva Travel" },
  { file: "240x400_agro_2.gif", alt: "Баннер AgroSputnik — семечки" },
  { file: "240x400_Frau.gif", alt: "Баннер Фрау Марта — горошек" },
  { file: "Agro_240x400.gif", alt: "Баннер AgroSputnik — козинаки" },
  { file: "240x400_Baisad.gif", alt: "Баннер Baisad — выиграй технику" },
];

function BannerCell({ children }: { children: ReactNode }) {
  return (
    <div className="bg-card/70 flex items-center justify-center rounded-2xl border p-6 backdrop-blur-sm">
      <div className="relative h-[400px] w-[240px] overflow-hidden rounded-sm bg-white shadow-lg ring-1 ring-black/10">
        {children}
        <span className="pointer-events-none absolute top-1 left-1 rounded-sm bg-white/80 px-1.5 py-0.5 text-[10px] leading-none text-neutral-600">
          реклама
        </span>
        <span
          aria-hidden
          className="pointer-events-none absolute top-1 right-1 rounded-sm bg-white/80 px-1.5 py-0.5 text-[10px] leading-none tracking-widest text-neutral-600"
        >
          •••
        </span>
      </div>
    </div>
  );
}

const Grid = ({ children }: { children: ReactNode }) => (
  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
    {children}
  </div>
);

const Page = () => {
  return (
    <Background className="overflow-hidden">
      <ThemedGridBackdrop />
      <div className="relative container py-28 lg:pt-44 lg:pb-32">
        <div className="mb-16 space-y-4 text-center">
          <h1 className="text-2xl tracking-tight md:text-4xl lg:text-5xl">
            Примеры баннеров
          </h1>
          <p className="text-muted-foreground mx-auto max-w-md leading-snug">
            Рекламные баннеры 240×400, которые мы делали для наших клиентов.
          </p>
        </div>

        <h2 className="text-muted-foreground mb-6 border-b py-4">HTML5-баннеры</h2>
        <Grid>
          {HTML5_BANNERS.map((banner, i) => (
            <BannerCell key={banner.dir}>
              <iframe
                src={`/banners/html5/${banner.dir}/${banner.file}`}
                title={`HTML5-баннер ${i + 1}`}
                width={240}
                height={400}
                loading="lazy"
                scrolling="no"
                className="block h-[400px] w-[240px] border-0"
              />
            </BannerCell>
          ))}
        </Grid>

        <h2 className="text-muted-foreground mt-16 mb-6 border-b py-4">GIF-баннеры</h2>
        <Grid>
          {GIF_BANNERS.map((banner) => (
            <BannerCell key={banner.file}>
              <Image
                src={`/banners/gif/${banner.file}`}
                alt={banner.alt}
                width={240}
                height={400}
                unoptimized
                className="h-full w-full object-cover"
              />
            </BannerCell>
          ))}
        </Grid>
      </div>
    </Background>
  );
};

export default Page;
