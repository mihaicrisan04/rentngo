import type { ComponentType } from "react";
import type { HomeHeroProps } from "@/app/[locale]/home-page-client";
import { Hero13 } from "./hero-13";

export interface HeroVariant {
  name: string;
  Hero: ComponentType<HomeHeroProps>;
}

export const HERO_VARIANTS: readonly HeroVariant[] = [
  { name: "Grand tour", Hero: Hero13 },
];

/** "1".."N" to a zero-based index, or null for anything else. */
export function parseHeroVariant(segment: string): number | null {
  const index = Number(segment) - 1;
  return Number.isInteger(index) && index >= 0 && index < HERO_VARIANTS.length
    ? index
    : null;
}
