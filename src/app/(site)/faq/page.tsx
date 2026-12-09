import type { Metadata } from "next";
import React from "react";

import { Background } from "@/components/background";
import { FAQ } from "@/components/blocks/faq";
import { Testimonials } from "@/components/blocks/testimonials";
import { DashedLine } from "@/components/dashed-line";

export const metadata: Metadata = {
  title: "Вопросы и ответы о programmatic-рекламе",
  description:
    "Ответы на частые вопросы о programmatic-рекламе Central ADV: как устроена закупка, какие бюджеты нужны, как считаются результаты и с чего начать.",
  alternates: { canonical: "/faq" },
};

const Page = () => {
  return (
    <Background>
      <FAQ
        className="py-28 text-center lg:pt-44 lg:pb-32"
        className2="max-w-xl lg:grid-cols-1"
        headerTag="h1"
      />
      <DashedLine className="mx-auto max-w-xl" />
      <Testimonials dashedLineClassName="hidden" />
    </Background>
  );
};

export default Page;
