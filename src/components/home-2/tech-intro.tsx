"use client";

import FolderInteraction from "@/components/folder-interaction";
import { RevealHeading } from "@/components/home-2/reveal-heading";
import { Reveal } from "@/components/home-2/reveal";

export function TechIntro() {
  return (
    <section id="solutions-intro" className="scroll-mt-24 overflow-x-clip py-6 lg:py-10">
      <div className="container xl:max-w-[1440px]!">
        <Reveal className="flex flex-col items-center gap-8 text-center lg:flex-row lg:items-center lg:justify-between lg:gap-16 lg:text-left">
          <div className="max-w-3xl">
            <p className="font-ui text-muted-foreground text-[13px]">Технологии и команда</p>
            <RevealHeading
              text="Независимая AdTech-компания с собственными технологиями"
              wrapperClassName="mt-4"
              className="text-3xl leading-[1.05] text-balance sm:text-5xl"
            />
            <p className="text-muted-foreground mx-auto mt-5 max-w-2xl text-[15px] leading-relaxed text-pretty sm:text-base lg:mx-0">
              За умными алгоритмами всегда стоит команда. Алгоритмы Central DSP
              обрабатывают сигналы в реальном времени, а стратегию определяют
              люди: мы адаптируем закупку, таргетинги и форматы под вашу задачу.
            </p>
          </div>
          <div className="flex w-full shrink-0 justify-center lg:w-auto">
            <FolderInteraction />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
