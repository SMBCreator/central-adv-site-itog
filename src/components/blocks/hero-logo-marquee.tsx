"use client";

import Image from "next/image";

import Marquee from "react-fast-marquee";

export const logos = [
  { name: "Mercury", src: "/logos/mercury.svg", width: 143, height: 26 },
  { name: "Watershed", src: "/logos/watershed.svg", width: 154, height: 31 },
  { name: "Retool", src: "/logos/retool.svg", width: 113, height: 22 },
  { name: "Descript", src: "/logos/descript.svg", width: 112, height: 27 },
  { name: "Perplexity", src: "/logos/perplexity.svg", width: 141, height: 32 },
  { name: "Monzo", src: "/logos/monzo.svg", width: 104, height: 18 },
  { name: "Ramp", src: "/logos/ramp.svg", width: 105, height: 28 },
  { name: "Raycast", src: "/logos/raycast.svg", width: 128, height: 33 },
  { name: "Arc", src: "/logos/arc.svg", width: 90, height: 28 },
];

const LOGO_HEIGHT = 20;

export const HeroLogoMarquee = () => {
  return (
    <div className="relative mx-auto w-full max-w-3xl">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-[linear-gradient(to_right,transparent,var(--foreground)_20%,var(--foreground)_80%,transparent)] opacity-10"
      />
      <div className="py-5 [mask-image:linear-gradient(to_right,transparent,black_18%,black_82%,transparent)] md:py-6">
        <p className="sr-only">
          {`Нам доверяют: ${logos.map((logo) => logo.name).join(", ")}`}
        </p>
        <Marquee speed={28} pauseOnHover autoFill aria-hidden="true">
          {logos.map((logo) => (
            <Image
              key={logo.name}
              src={logo.src}
              alt=""
              width={Math.round((logo.width / logo.height) * LOGO_HEIGHT)}
              height={LOGO_HEIGHT}
              className="mx-7 h-4 w-auto object-contain opacity-45 grayscale select-none md:mx-10 md:h-5 dark:invert"
            />
          ))}
        </Marquee>
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-[linear-gradient(to_right,transparent,var(--foreground)_20%,var(--foreground)_80%,transparent)] opacity-10"
      />
    </div>
  );
};
