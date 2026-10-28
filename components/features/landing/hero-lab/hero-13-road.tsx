"use client";

import * as React from "react";
import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "motion/react";

import type { TrustItem } from "@/hooks/use-trust-items";
import { Hero13Car } from "./hero-13-car";
import {
  useElementSize,
  useScrollDrive,
  type ElementSize,
} from "./road-motion";

const GRAIN = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.95' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;
const PAINT_WEAR = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='w'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.32' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -14 10.4'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23w)'/%3E%3C/svg%3E")`;

/** Vertical layout of the band, in % of its height. */
const LANE_DIVIDER = 50;
const OUR_LANE = 65;
const ONCOMING_LANE = 35;

interface RoadGeometry {
  carX: number;
  spacing: number;
  travel: number;
  length: number;
}

function roadGeometry(
  { width, height, isDesktop }: ElementSize,
  stops: number,
): RoadGeometry {
  const carX = width * (isDesktop ? 0.24 : 0.3);
  const spacing = Math.max(width * 0.8, height * 3.2);
  const travel = stops * spacing;
  return { carX, spacing, travel, length: carX + travel + spacing + width };
}

function Arrow({
  x,
  y,
  pointsLeft = false,
}: {
  x: number;
  y: number;
  pointsLeft?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 120 30"
      className="absolute h-[9cqh] w-[36cqh] -translate-x-1/2 -translate-y-1/2 fill-current"
      style={{
        left: x,
        top: `${y}%`,
        rotate: pointsLeft ? "180deg" : undefined,
      }}
    >
      <path d="M0 11h86V0l34 15-34 15V19H0Z" />
    </svg>
  );
}

interface StopProgressProps {
  progress: MotionValue<number>;
  index: number;
  count: number;
}

function StopProgress({ progress, index, count }: StopProgressProps) {
  const scaleX = useTransform(progress, (p) =>
    Math.min(Math.max(p * count - index, 0), 1),
  );
  return (
    <motion.span
      aria-hidden="true"
      className="absolute -top-px left-0 h-0.5 w-full origin-left bg-primary"
      style={{ scaleX }}
    />
  );
}

interface Hero13RoadProps {
  heading: string;
  items: TrustItem[];
  details: readonly string[];
}

/** A stretch of road seen from above; what comes with every rental is painted on the asphalt. */
export function Hero13Road({ heading, items, details }: Hero13RoadProps) {
  const driveRef = React.useRef<HTMLDivElement>(null);
  const bandRef = React.useRef<HTMLDivElement>(null);
  const size = useElementSize(bandRef);
  const progress = useScrollDrive(driveRef, ["start start", "end end"]);
  const geometry = React.useMemo(
    () => (size ? roadGeometry(size, items.length) : null),
    [size, items.length],
  );

  const reduceMotion = useReducedMotion();
  const travel = useMotionValue(0);
  React.useLayoutEffect(() => {
    if (geometry) travel.set(reduceMotion ? 0 : geometry.travel);
  }, [geometry, reduceMotion, travel]);
  const roadX = useTransform(() => -progress.get() * travel.get());
  const carY = useTransform(
    progress,
    (p) => `${Math.sin(p * Math.PI * 7) * 4}%`,
  );
  const carTilt = useTransform(
    progress,
    (p) => Math.cos(p * Math.PI * 7) * 0.8,
  );

  const [active, setActive] = React.useState(0);
  useMotionValueEvent(progress, "change", (p) =>
    setActive(Math.min(items.length - 1, Math.floor(p * items.length))),
  );

  return (
    <div ref={driveRef} className="relative h-[300vh] motion-reduce:h-auto">
      <div className="sticky top-0 flex h-svh flex-col justify-center gap-6 overflow-hidden pt-16 motion-reduce:static motion-reduce:h-auto motion-reduce:py-16 md:gap-10 md:pt-20">
        <h2 className="mx-auto w-full max-w-7xl px-4 font-heading text-3xl leading-tight font-bold tracking-tight md:px-6 md:text-5xl">
          {heading}
        </h2>

        <div
          ref={bandRef}
          aria-hidden="true"
          className="relative h-[34svh] min-h-56 w-full shrink-0 overflow-hidden [container-type:size] md:h-[40svh] md:max-h-[26rem]"
        >
          <div className="absolute inset-x-0 top-0 h-[14%] bg-[#055E3B] dark:bg-[#0c1a13]" />
          <div className="absolute inset-x-0 top-[14%] h-[4%] bg-[#e4dfd1] dark:bg-[#34322c]" />
          <div className="absolute inset-x-0 top-[18%] h-[64%] bg-[#3b3832] dark:bg-[#151515]" />
          <div className="absolute inset-x-0 top-[82%] h-[4%] bg-[#e4dfd1] dark:bg-[#34322c]" />
          <div className="absolute inset-x-0 top-[86%] h-[14%] bg-[#055E3B] dark:bg-[#0c1a13]" />
          <div className="absolute inset-x-0 top-[18%] h-[64%] shadow-[inset_0_10px_14px_-10px_rgba(0,0,0,0.5),inset_0_-10px_14px_-10px_rgba(0,0,0,0.5)]" />

          {geometry && (
            <motion.div
              className="absolute inset-y-0 left-0 will-change-transform"
              style={{ width: geometry.length, x: roadX }}
            >
              <div
                className="absolute inset-0 opacity-30 mix-blend-overlay dark:opacity-20"
                style={{ backgroundImage: GRAIN }}
              />
              <div className="absolute inset-x-0 top-[14%] h-[4%] bg-[repeating-linear-gradient(to_right,transparent_0_calc(24cqh-1px),rgba(0,0,0,0.12)_calc(24cqh-1px)_24cqh)]" />
              <div className="absolute inset-x-0 top-[82%] h-[4%] bg-[repeating-linear-gradient(to_right,transparent_0_calc(24cqh-1px),rgba(0,0,0,0.12)_calc(24cqh-1px)_24cqh)]" />

              <div
                className="absolute inset-0 text-[#f4f1e8] dark:text-[#b9b4a6]"
                style={{ maskImage: PAINT_WEAR, WebkitMaskImage: PAINT_WEAR }}
              >
                <div className="absolute inset-x-0 top-[20.5%] h-[1.6cqh] bg-current" />
                <div className="absolute inset-x-0 top-[77.9%] h-[1.6cqh] bg-current" />
                <div
                  className="absolute inset-x-0 h-[1.6cqh] -translate-y-1/2 bg-[repeating-linear-gradient(to_right,currentColor_0_22cqh,transparent_22cqh_58cqh)]"
                  style={{ top: `${LANE_DIVIDER}%` }}
                />

                {items.map((item, index) => {
                  const at = geometry.carX + (index + 0.5) * geometry.spacing;
                  return (
                    <React.Fragment key={item.label}>
                      <span
                        className="absolute -translate-x-1/2 -translate-y-1/2 font-heading text-[15cqh] leading-none font-extrabold tracking-[0.02em] whitespace-nowrap uppercase"
                        style={{ left: at, top: `${OUR_LANE}%` }}
                      >
                        {item.label}
                      </span>
                      <Arrow x={at - geometry.spacing / 2} y={OUR_LANE} />
                      <Arrow
                        x={at + geometry.spacing * 0.1}
                        y={ONCOMING_LANE}
                        pointsLeft
                      />
                    </React.Fragment>
                  );
                })}
                <Arrow
                  x={
                    geometry.carX +
                    (items.length + 0.5) * geometry.spacing -
                    geometry.spacing / 2
                  }
                  y={OUR_LANE}
                />
              </div>
            </motion.div>
          )}

          {geometry && (
            <motion.div
              className="absolute h-[20cqh] w-[46cqh] -translate-x-1/2 -translate-y-1/2"
              style={{
                left: geometry.carX,
                top: `${OUR_LANE}%`,
                y: carY,
                rotate: carTilt,
              }}
            >
              <div className="absolute top-1/2 left-[92%] hidden h-[52cqh] w-[150cqh] -translate-y-1/2 bg-[linear-gradient(to_right,rgba(255,236,190,0.32),rgba(255,236,190,0.08)_55%,transparent)] [clip-path:polygon(0_40%,100%_0,100%_100%,0_60%)] dark:block" />
              <Hero13Car className="relative h-full w-full drop-shadow-[0_1.4cqh_1.2cqh_rgba(0,0,0,0.45)] dark:drop-shadow-[0_0_2cqh_rgba(0,0,0,0.8)]" />
            </motion.div>
          )}
        </div>

        <ol className="mx-auto grid w-full max-w-7xl grid-cols-2 gap-x-4 gap-y-5 px-4 md:grid-cols-4 md:gap-x-8 md:px-6">
          {items.map((item, index) => (
            <li
              key={item.label}
              data-active={index === active}
              className="relative border-t border-foreground/15 pt-3 opacity-45 transition-opacity duration-500 data-[active=true]:opacity-100 motion-reduce:opacity-100 md:pt-5"
            >
              <StopProgress
                progress={progress}
                index={index}
                count={items.length}
              />
              <p className="flex items-center gap-2 font-heading text-xs font-semibold tracking-[0.18em] text-muted-foreground tabular-nums">
                {String(index + 1).padStart(2, "0")}
                <item.icon className="size-3.5" strokeWidth={2} />
              </p>
              <h3 className="mt-2 font-heading text-lg leading-tight font-bold tracking-tight md:text-2xl">
                {item.label}
              </h3>
              <p className="mt-1 text-sm leading-snug text-pretty text-muted-foreground md:text-base">
                {details[index]}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
