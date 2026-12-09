import { ShimmerText } from "@/components/shimmer-text";

export function HeroHeadline() {
  return (
    <h1 className="font-logo text-foreground text-4xl leading-[1.05] whitespace-nowrap md:text-5xl xl:text-6xl">
      <ShimmerText duration={2} delay={0.8}>
        Central ADV
      </ShimmerText>
    </h1>
  );
}
