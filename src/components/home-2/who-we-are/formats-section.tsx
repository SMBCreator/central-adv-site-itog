import { AccordionOS, type AccordionItem } from "@/components/accordionos";

import { FORMATS } from "./data";
import { RevealHeading } from "@/components/home-2/reveal-heading";

const ITEMS: AccordionItem[] = FORMATS.map((format) => ({
  id: format.id,
  title: format.title,
  badge: format.pro,
  claim: (
    <>
      <p>{format.where}</p>
      <ul aria-label="Подходит для" className="flex flex-wrap gap-1.5">
        {format.tags.map((tag) => (
          <li
            key={tag}
            className="font-ui border-foreground/15 text-foreground rounded-full border px-2.5 py-1 text-[12px] leading-none"
          >
            {tag}
          </li>
        ))}
      </ul>
      <p>
        <span className="text-foreground font-medium">Как настроим: </span>
        {format.setup}.
      </p>
    </>
  ),
  image: `/formats/${format.id}.webp`,
  alt: `Пример формата «${format.title}» (${format.pro})`,
}));

export function FormatsSection() {
  return (
    <section
      id="formats"
      aria-labelledby="formats-title"
      className="relative scroll-mt-24 pb-14 lg:pb-16"
    >
      <div className="container xl:max-w-[1440px]!">
        <div className="mx-auto max-w-3xl text-center">
          <p className="font-ui text-muted-foreground text-[13px]">Форматы</p>
          <RevealHeading
            id="formats-title"
            text="Где показываем вашу рекламу"
            wrapperClassName="mt-4"
            className="text-3xl leading-[1.05] text-balance sm:text-5xl"
          />
        </div>

        <div className="mt-10">
          <AccordionOS items={ITEMS} />
        </div>
      </div>
    </section>
  );
}
