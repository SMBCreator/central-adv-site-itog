"use client";

import {
  AlertDiamondIcon,
  AppStoreIcon,
  Calendar01Icon,
  ChartIncreaseIcon,
  Clock01Icon,
  Coins01Icon,
  ComputerPhoneSyncIcon,
  Copy01Icon,
  DatabaseIcon,
  FingerPrintIcon,
  GraduationScrollIcon,
  Location01Icon,
  Location05Icon,
  Male02Icon,
  News01Icon,
  PieChartIcon,
  Radio01Icon,
  RepeatIcon,
  ShieldUserIcon,
  SmartPhone01Icon,
  Sword01Icon,
  Timer01Icon,
  UserGroupIcon,
  UserSearch01Icon,
  Wallet01Icon,
  Fire02Icon,
} from "@hugeicons/core-free-icons";

import { HeroGradient } from "@/components/home-2/hero";
import { RevealHeading } from "@/components/home-2/reveal-heading";
import MagnifiedBento, { type BentoTag } from "@/components/magnified-bento";

const TARGETING_ROWS: BentoTag[][] = [
  [
    { id: "geo", icon: Location01Icon, label: "Геотаргетинг (% бюджета)" },
    { id: "supergeo", icon: Location05Icon, label: "СуперГео" },
    { id: "sites", icon: News01Icon, label: "Тематики площадок и страниц" },
    { id: "apps", icon: AppStoreIcon, label: "Тематики приложений" },
    { id: "devices", icon: SmartPhone01Icon, label: "Таргетинг по устройствам" },
    { id: "cross", icon: ComputerPhoneSyncIcon, label: "Cross-device синхронизация" },
  ],
  [
    { id: "audience", icon: UserGroupIcon, label: "Основная ЦА" },
    { id: "gender", icon: Male02Icon, label: "Пол" },
    { id: "income", icon: Wallet01Icon, label: "Уровень дохода" },
    { id: "education", icon: GraduationScrollIcon, label: "Образование" },
    { id: "profiles", icon: UserSearch01Icon, label: "Отдельные профили" },
    { id: "interests", icon: Fire02Icon, label: "Интересы" },
    { id: "segments", icon: PieChartIcon, label: "Сегменты" },
  ],
  [
    { id: "remarketing", icon: RepeatIcon, label: "Ремаркетинг" },
    { id: "competitors", icon: Sword01Icon, label: "Конкурентный таргетинг" },
    { id: "lookalike", icon: Copy01Icon, label: "Look-a-like" },
    { id: "behavior", icon: FingerPrintIcon, label: "Цифровое поведение" },
    { id: "frequency", icon: Timer01Icon, label: "Частота показа" },
    { id: "time", icon: Calendar01Icon, label: "Время и дни показа" },
  ],
  [
    { id: "safety", icon: ShieldUserIcon, label: "Brand Safety" },
    { id: "fraud", icon: AlertDiamondIcon, label: "Anti Fraud" },
    { id: "lift", icon: ChartIncreaseIcon, label: "Brand Lift" },
    { id: "radio", icon: Radio01Icon, label: "Radio Sync" },
    { id: "bidding", icon: Coins01Icon, label: "Bidding Rules" },
    { id: "dmp", icon: DatabaseIcon, label: "Данные DMP" },
  ],
];

export function TargetingBentoSection() {
  return (
    <section
      id="targeting-bento"
      aria-labelledby="targeting-bento-title"
      className="scroll-mt-24 py-6 lg:py-8"
    >
      <div className="container xl:max-w-[1440px]!">
        <div className="relative isolate overflow-hidden rounded-3xl bg-[#2a5bff] px-5 py-10 text-white sm:px-10 sm:py-14 lg:px-12 xl:px-16">
          <HeroGradient />
          <div className="grid grid-cols-[minmax(0,1fr)] items-center gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-12">
            <div className="mx-auto max-w-xl text-center lg:mx-0 lg:text-left">
              <p className="font-ui text-[13px] text-white/75">Таргетинги</p>
              <RevealHeading
                id="targeting-bento-title"
                text="Множество условий подбора аудитории"
                wrapperClassName="mt-4"
                className="text-3xl leading-[1.05] text-balance sm:text-5xl"
              />
              <p className="font-medeo mt-5 text-[15px] leading-relaxed text-pretty text-white/80 sm:text-base">
                Условия комбинируются внутри одной кампании. Итоговый отбор
                делает модель.
              </p>
            </div>
            <div className="min-w-0">
              <MagnifiedBento
                rows={TARGETING_ROWS}
                containerHeight="h-[240px] sm:h-[300px]"
                className="max-w-none"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
