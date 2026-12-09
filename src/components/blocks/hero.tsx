import Eye from "@animated-color-icons/lucide-react/Eye";
import Magnet from "@animated-color-icons/lucide-react/Magnet";
import Megaphone from "@animated-color-icons/lucide-react/Megaphone";
import Target from "@animated-color-icons/lucide-react/Target";
import { ArrowRight } from "lucide-react";

import { HeroAnnouncement } from "@/components/blocks/hero-announcement";
import { HeroFeatureRotator } from "@/components/blocks/hero-feature-rotator";
import { HeroLogoMarquee } from "@/components/blocks/hero-logo-marquee";
import { HeroGridBackdrop } from "@/components/blocks/hero-grid-backdrop";
import { HeroHeadline } from "@/components/blocks/hero-headline";
import { HeroMark } from "@/components/blocks/hero-mark";
import { BlurReveal } from "@/components/blur-reveal";
import { Button } from "@/components/ui/button";

const features = [
  {
    title: "Охват и узнаваемость",
    description: "Качественный контакт на проверенных площадках: видеоролики, баннеры, нативка и Smart TV.",
    icon: Megaphone,
  },
  {
    title: "Вовлечение и интерес",
    description: "Работа с теплой аудиторией через поведенческие сигналы и контекстное окружение.",
    icon: Eye,
  },
  {
    title: "Укрепление намерения ",
    description: "Дожим сомневающихся пользователей персонализированными предложениями.",
    icon: Magnet,
  },
  {
    title: "Целевое действие",
    description: "AI оптимизация и ремаркетиег для достижения нужного KPI.\n\n",
    icon: Target,
  },
];

export const Hero = () => {
  return (
    <section className="relative flex min-h-[calc(100svh-0.625rem)] flex-col justify-center gap-14 overflow-hidden rounded-t-4xl pt-28 pb-8 lg:pt-32 lg:pb-10">
      <HeroGridBackdrop />
      {/* Logo sits in a centered auto column between two equal 1fr columns.
          The left block is pinned to the container edge with a fixed width,
          and the right list is offset by the same leftover space, so both
          sit at mirrored distances from the logo (as on vercel.com). */}
      <div className="relative container my-auto grid w-full items-center gap-12 xl:max-w-[1440px]! lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:gap-x-0">
        <div className="max-lg:flex max-lg:flex-col max-lg:items-center max-lg:text-center lg:w-[23rem] lg:justify-self-start">
          <HeroHeadline />

          <div className="mt-4 lg:hidden">
            <HeroFeatureRotator items={features.map((f) => f.title)} />
          </div>

          <BlurReveal
            as="p"
            delay={0.3}
            speedReveal={3}
            className="text-muted-foreground mt-5 max-w-sm text-[15px] leading-[1.5] max-lg:hidden"
          >
            Programmatic-платформа автоматизированной закупки рекламы, которая оптимизируется под ваши KPI в режиме реального времени.
          </BlurReveal>

          <div className="mt-8 flex items-center gap-3 max-lg:w-full max-lg:max-w-sm max-lg:flex-col max-lg:items-stretch lg:flex-wrap">
            <Button asChild className="max-lg:h-11">
              <a href="https://t.me/central_adv_ru">Обсудить проект</a>
            </Button>
            <Button variant="outline" asChild className="max-lg:h-11">
              <a href="https://example.com/mediaplan">
                Получить медиаплан
                <ArrowRight className="stroke-3" />
              </a>
            </Button>
          </div>
        </div>

        <div className="flex flex-col items-center gap-8 max-lg:order-first lg:relative lg:gap-0">
          <HeroAnnouncement className="lg:absolute lg:bottom-[calc(100%+max(2.5rem,25svh-132px))]" />
          <HeroMark />
        </div>

        <ul className="relative flex flex-col justify-center gap-3 max-lg:hidden lg:ml-[calc(100%-23rem)] lg:w-full lg:max-w-[27.5rem] lg:justify-self-start">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <li
                key={feature.title}
                tabIndex={0}
                className="al-icon-wrapper group/feature focus-visible:ring-ring/50 flex cursor-default gap-2.5 rounded-md outline-none focus-visible:ring-2 lg:gap-4"
              >
                <Icon
                  aria-hidden="true"
                  className="text-foreground mt-1 size-4 shrink-0 lg:size-5"
                />
                <div className="min-w-0">
                  <h2 className="font-text text-foreground font-semibold">
                    {feature.title}
                  </h2>
                  <div className="grid grid-rows-[0fr] transition-[grid-template-rows] duration-300 ease-out group-hover/feature:grid-rows-[1fr] group-focus/feature:grid-rows-[1fr]">
                    <p className="text-muted-foreground w-[25rem] max-w-[calc(100vw-4rem)] overflow-hidden text-sm text-pretty opacity-0 transition-opacity duration-300 group-hover/feature:opacity-100 group-focus/feature:opacity-100">
                      <span className="block pt-1">{feature.description}</span>
                    </p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="relative container">
        <HeroLogoMarquee />
      </div>
    </section>
  );
};
