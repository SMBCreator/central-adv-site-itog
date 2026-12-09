import { ArrowUpRight, MapPin } from "lucide-react";

import { Reveal } from "@/components/home-2/reveal";
import { RevealHeading } from "@/components/home-2/reveal-heading";

const OFFICES = [
  {
    city: "Санкт-Петербург",
    phone: "+7 (812) 200-97-74",
    tel: "+78122009774",
    topic: "Реклама и планирование",
    description: "Ответим на любой вопрос по рекламным кампаниям и планированию.",
  },
  {
    city: "Смоленск",
    phone: "+7 (909) 257-13-36",
    tel: "+79092571336",
    topic: "Бухгалтерия и право",
    description: "Вопросы бухгалтерии и юридические вопросы.",
  },
  {
    city: "Минск",
    phone: "+375 (44) 786-91-17",
    tel: "+375447869117",
    topic: "Технические вопросы",
    description:
      "Технические вопросы, вопросы по интеграции и сотрудничеству для технических партнёров.",
  },
];

export function ContactOffices() {
  return (
    <section
      aria-labelledby="contact-offices-title"
      className="relative scroll-mt-24 pt-10 pb-12 lg:pt-16 lg:pb-16"
    >
      <div className="container xl:max-w-[1440px]!">
        <div className="mx-auto max-w-3xl text-center">
          <p className="font-ui text-muted-foreground text-[13px]">Офисы</p>
          <RevealHeading
            id="contact-offices-title"
            text="Контакты"
            wrapperClassName="mt-4"
            className="text-3xl leading-[1.05] text-balance sm:text-5xl"
          />
          <p className="text-muted-foreground mx-auto mt-5 max-w-2xl text-base leading-relaxed text-pretty">
            Три офиса — три направления. Позвоните туда, где ответят на ваш
            вопрос быстрее всего.
          </p>
        </div>

        <Reveal>
          <ul className="mt-10 grid gap-5 lg:grid-cols-3">
            {OFFICES.map((office) => (
              <li
                key={office.city}
                className="border-border bg-card group relative flex flex-col gap-6 rounded-3xl border p-6 transition-colors duration-300 hover:bg-accent sm:p-8"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="font-ui text-muted-foreground inline-flex items-center gap-2 text-[13px]">
                    <MapPin className="size-4" aria-hidden />
                    {office.topic}
                  </span>
                  <ArrowUpRight
                    aria-hidden
                    className="text-muted-foreground size-5 shrink-0 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  />
                </div>

                <div className="flex flex-col gap-3">
                  <h3 className="font-display text-2xl leading-tight">{office.city}</h3>
                  <a
                    href={`tel:${office.tel}`}
                    className="text-foreground text-xl font-medium tabular-nums underline-offset-4 before:absolute before:inset-0 before:rounded-3xl hover:underline sm:text-2xl"
                  >
                    {office.phone}
                  </a>
                </div>

                <p className="text-muted-foreground mt-auto text-[15px] leading-relaxed text-pretty">
                  {office.description}
                </p>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
