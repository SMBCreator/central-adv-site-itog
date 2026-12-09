import Link from "next/link";

import { Background } from "@/components/background";

import { POLICY_SECTIONS, POLICY_TITLE, type PolicyBlock } from "./policy-data";

const NUMBERED = /^(\d+\.\d+\.?)\s+([\s\S]*)$/;

function sectionId(title: string) {
  return `section-${title.split(".")[0]}`;
}

function Block({ block }: { block: PolicyBlock }) {
  if (block.t === "table") {
    return (
      <dl className="border-foreground/10 divide-foreground/10 my-2 divide-y overflow-hidden rounded-2xl border">
        {block.rows.map(([label, items]) => (
          <div key={label} className="grid gap-1.5 p-4 sm:grid-cols-[12rem_1fr] sm:gap-6">
            <dt className="font-ui text-muted-foreground text-[13px]">{label}</dt>
            <dd>
              <ul className="flex flex-col gap-1.5">
                {items.map((item) => (
                  <li key={item} className="flex gap-2.5 leading-relaxed">
                    <span aria-hidden className="bg-foreground mt-2.5 size-1 shrink-0 rounded-full" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </dd>
          </div>
        ))}
      </dl>
    );
  }

  const match = NUMBERED.exec(block.text);
  if (!match) return <p className="text-muted-foreground leading-relaxed">{block.text}</p>;
  return (
    <p className="text-muted-foreground flex gap-3 leading-relaxed">
      <span className="font-ui text-foreground/60 w-10 shrink-0 text-[13px] leading-[1.9]">{match[1]}</span>
      <span>{match[2]}</span>
    </p>
  );
}

const Page = () => {
  return (
    <Background>
      <article className="mx-auto max-w-3xl px-4 py-28 lg:pt-44 lg:pb-32">
        <header className="text-center">
          <p className="font-ui text-muted-foreground text-[13px]">Документы</p>
          <h1 className="mt-4 text-3xl leading-[1.1] text-balance sm:text-5xl">{POLICY_TITLE}</h1>
          <p className="text-muted-foreground mx-auto mt-5 max-w-xl text-base leading-relaxed text-pretty">
            Как ООО «ЮКОН» (Central ADV) обрабатывает и защищает персональные данные посетителей сайта.
          </p>
        </header>

        <nav aria-label="Разделы политики" className="border-foreground/10 mt-12 rounded-2xl border p-5">
          <ol className="grid gap-x-8 gap-y-2 text-sm sm:grid-cols-2">
            {POLICY_SECTIONS.map((section) => (
              <li key={section.title}>
                <a
                  href={`#${sectionId(section.title)}`}
                  className="text-muted-foreground hover:text-foreground focus-visible:ring-ring/50 rounded-sm leading-snug transition-colors outline-none focus-visible:ring-2"
                >
                  {section.title}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="mt-12 flex flex-col gap-12">
          {POLICY_SECTIONS.map((section) => (
            <section key={section.title} id={sectionId(section.title)} className="scroll-mt-28">
              <h2 className="border-foreground/10 border-b pb-3 text-xl leading-snug text-balance sm:text-2xl">
                {section.title}
              </h2>
              <div className="mt-5 flex flex-col gap-4 text-[15px]">
                {section.blocks.map((block, index) => (
                  <Block key={index} block={block} />
                ))}
              </div>
            </section>
          ))}
        </div>

        <p className="text-muted-foreground mt-16 text-center text-sm">
          <Link href="/" className="hover:text-foreground underline underline-offset-4">
            Вернуться на главную
          </Link>
        </p>
      </article>
    </Background>
  );
};

export default Page;
