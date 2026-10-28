"use client";

import { motion, useReducedMotion } from "motion/react";
import { useLocale, useTranslations } from "next-intl";

import type { HomeHeroProps } from "@/app/[locale]/home-page-client";
import { useTrustItems } from "@/hooks/use-trust-items";
import { CompactSearchBar } from "./compact-search-bar";
import { Hero13Road } from "./hero-13-road";
import { useLowestFromPrice } from "./use-lowest-from-price";

const COPY = {
  ro: {
    eyebrow: "Închirieri auto · Cluj-Napoca",
    titleLead: "Drumul tău",
    titleTail: "începe la noi.",
    roadHeading: "Inclus în fiecare închiriere",
    carAlt: "Sedan premium negru, parcat la start",
    details: [
      "Garanția se poate achita și în numerar, la preluare.",
      "Te așteptăm la Aeroportul Internațional Avram Iancu Cluj.",
      "Ne găsești la telefon sau pe WhatsApp, la orice oră.",
      "Ești acoperit pe tot drumul, fără costuri ascunse.",
    ],
  },
  en: {
    eyebrow: "Car rental · Cluj-Napoca",
    titleLead: "Your road",
    titleTail: "starts with us.",
    roadHeading: "Included with every rental",
    carAlt: "Black premium sedan, parked at the start",
    details: [
      "The deposit can also be paid in cash at pickup.",
      "We meet you at Avram Iancu International Airport, Cluj.",
      "Reach us by phone or WhatsApp, at any hour.",
      "Covered for the whole trip, with no hidden costs.",
    ],
  },
} as const;

const EASE = [0.22, 1, 0.36, 1] as const;

export function Hero13({
  searchState,
  updateSearchField,
  vehicles,
}: HomeHeroProps) {
  const t = useTranslations("homepage");
  const tCard = useTranslations("vehicleCard");
  const locale = useLocale();
  const copy = COPY[locale === "en" ? "en" : "ro"];
  const trustItems = useTrustItems();
  const lowestPrice = useLowestFromPrice(vehicles);
  const reduceMotion = useReducedMotion();

  const reveal = (delay: number, distance = 18) => ({
    initial: { opacity: 0, y: distance },
    animate: { opacity: 1, y: 0 },
    transition: reduceMotion
      ? { duration: 0 }
      : { duration: 0.9, delay, ease: EASE },
  });

  return (
    <section className="relative isolate">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[900px] bg-[radial-gradient(55%_50%_at_75%_30%,color-mix(in_oklch,var(--primary)_16%,transparent),transparent)]"
      />

      <div className="mx-auto w-full max-w-7xl px-4 pt-8 md:px-6 md:pt-14 lg:pt-16">
        <div className="relative">
          <motion.p
            {...reveal(0)}
            className="flex items-center gap-3 text-xs font-medium tracking-[0.22em] text-muted-foreground uppercase md:text-sm"
          >
            <span className="h-px w-8 bg-primary" />
            {copy.eyebrow}
          </motion.p>
          <h1 className="mt-5 font-heading text-[3.4rem] leading-[0.92] font-bold tracking-[-0.035em] sm:text-7xl md:text-8xl lg:text-[7.25rem]">
            <motion.span {...reveal(0.06, 28)} className="block">
              {copy.titleLead}
            </motion.span>
            <motion.span
              {...reveal(0.14, 28)}
              className="block text-[#a27d27] dark:text-[#F0BB0D]"
            >
              {copy.titleTail}
            </motion.span>
          </h1>
          <motion.p
            {...reveal(0.22)}
            className="mt-6 max-w-md text-base leading-relaxed text-pretty text-muted-foreground md:text-lg lg:max-w-sm"
          >
            {t("subtitle")}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, x: 80 }}
            animate={{ opacity: 1, x: 0 }}
            transition={
              reduceMotion
                ? { duration: 0 }
                : { duration: 1.2, delay: 0.25, ease: EASE }
            }
            className="pointer-events-none relative -mx-4 mt-6 md:absolute md:right-[-3%] md:bottom-[-3rem] md:mx-0 md:mt-0 md:w-[54%] lg:w-[50%]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/hero-lab/assets/car-three-quarter.png"
              alt={copy.carAlt}
              className="relative z-10 w-full"
            />
            {lowestPrice !== null && (
              <div className="absolute top-[8%] right-[10%] z-20 flex items-baseline gap-1.5 rounded-full bg-foreground px-4 py-2 text-background shadow-xl">
                <span className="text-xs font-semibold opacity-75">
                  {tCard("fromPrice")}
                </span>
                <span className="font-heading text-xl leading-none font-bold tabular-nums">
                  {Math.round(lowestPrice)} €
                </span>
                <span className="text-xs font-semibold opacity-75">
                  {tCard("perDay")}
                </span>
              </div>
            )}
          </motion.div>
        </div>

        <motion.div {...reveal(0.32)} className="relative z-20 mt-4 md:mt-10">
          <CompactSearchBar
            searchState={searchState}
            updateSearchField={updateSearchField}
            layout="row"
          />
        </motion.div>
      </div>

      <Hero13Road
        heading={copy.roadHeading}
        items={trustItems}
        details={copy.details}
      />
    </section>
  );
}
