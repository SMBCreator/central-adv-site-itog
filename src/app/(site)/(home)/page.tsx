import { Solutions } from "@/components/blocks/solutions/solutions";
import { BlogSection } from "@/components/blog/blog-section";
import { CasesSection } from "@/components/home-2/cases-section";
import { Reveal } from "@/components/home-2/reveal";
import { HeroV2 } from "@/components/home-2/hero";
import { FormatsSection } from "@/components/home-2/who-we-are/formats-section";
import { FaqSection } from "@/components/home-2/faq/faq-section";
import { TargetingBentoSection } from "@/components/home-2/targeting-bento-section";
import { TechIntro } from "@/components/home-2/tech-intro";
import { WhoWeAre } from "@/components/home-2/who-we-are/who-we-are";

export const revalidate = 60;

export default function HomeTwo() {
  return (
    <>
      <HeroV2 />
      <TechIntro />
      <Reveal>
        <FormatsSection />
      </Reveal>
      <Reveal>
        <WhoWeAre />
      </Reveal>
      <Reveal>
        <TargetingBentoSection />
      </Reveal>
      <Solutions />
      <Reveal>
        <CasesSection />
      </Reveal>
      <BlogSection />
      <Reveal>
        <FaqSection />
      </Reveal>
    </>
  );
}
