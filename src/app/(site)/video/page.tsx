import type { Metadata } from "next";

import { Background } from "@/components/background";

export const metadata: Metadata = {
  title: "Видео Central DSP — версии для сайта и соцсетей",
  description:
    "Ролик о Central DSP: версия для сайта без звука и версии со звуком для соцсетей в форматах 16:9 и 9:16.",
  robots: { index: false },
};

const formats = (prefix: string, poster: string) => [
  {
    title: "Соцсети 16:9 — со звуком",
    note: "YouTube, Telegram, VK, презентации",
    src: `/video/${prefix}-social-16x9-30s.mp4`,
    vertical: false,
    poster,
  },
  {
    title: "Соцсети 9:16 — со звуком",
    note: "Reels, Shorts, Stories, клипы VK",
    src: `/video/${prefix}-social-9x16-30s.mp4`,
    vertical: true,
    poster,
  },
  {
    title: "Сайт 16:9 — без звука",
    note: "Автовоспроизведение в блоке на главной",
    src: `/video/${prefix}-site-30s.mp4`,
    vertical: false,
    poster,
  },
];

const VERSIONS = [
  {
    id: "version-4",
    title: "Версия 4",
    note: "Новый хук с зачёркиванием, крупные фрагменты кабинета в родных цветах",
    videos: formats("central-dsp-v4", "/video/central-dsp-v4-poster.jpg"),
  },
  {
    id: "version-3",
    title: "Версия 3",
    note: "Кабинет целиком в 3D-наклоне",
    videos: formats("central-dsp", "/video/central-dsp-poster.jpg"),
  },
];

export default function VideoPage() {
  return (
    <Background>
      <main className="container py-28 lg:pt-40 lg:pb-32">
        <header className="mx-auto max-w-2xl text-center">
          <h1 className="text-3xl font-semibold tracking-tight lg:text-5xl">
            Видео Central DSP
          </h1>
          <p className="text-muted-foreground mt-4 text-lg">
            30 секунд. Нажмите play, чтобы посмотреть со звуком, или скачайте
            файл по ссылке под плеером.
          </p>
        </header>

        {VERSIONS.map((version) => (
        <section key={version.id} className="mt-16" aria-labelledby={version.id}>
          <div className="border-b pb-4">
            <h2 id={version.id} className="text-2xl font-semibold tracking-tight">
              {version.title}
            </h2>
            <p className="text-muted-foreground mt-1 text-sm">{version.note}</p>
          </div>
        <ul className="mt-8 grid items-start gap-10 lg:grid-cols-[2fr_1fr]">
          {version.videos.map((v) => (
            <li
              key={v.src}
              className={v.vertical ? "lg:row-span-2" : undefined}
            >
              <div className="bg-background overflow-hidden rounded-2xl border shadow-sm">
                <video
                  className={
                    v.vertical
                      ? "mx-auto block aspect-[9/16] max-h-[80vh] w-full"
                      : "block aspect-video w-full"
                  }
                  src={v.src}
                  poster={v.vertical ? undefined : v.poster}
                  controls
                  playsInline
                  preload="metadata"
                />
              </div>
              <div className="mt-3 flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <h3 className="font-semibold">{v.title}</h3>
                  <p className="text-muted-foreground text-sm">{v.note}</p>
                </div>
                <a
                  href={v.src}
                  download
                  className="text-sm font-medium underline underline-offset-4"
                >
                  Скачать MP4
                </a>
              </div>
            </li>
          ))}
        </ul>
        </section>
        ))}
      </main>
    </Background>
  );
}
