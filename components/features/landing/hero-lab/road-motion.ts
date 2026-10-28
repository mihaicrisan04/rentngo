"use client";

import * as React from "react";
import {
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  type MotionValue,
  type UseScrollOptions,
} from "motion/react";

export interface ElementSize {
  width: number;
  height: number;
  isDesktop: boolean;
}

const DESKTOP_QUERY = "(min-width: 768px)";

export function useElementSize(ref: React.RefObject<HTMLElement | null>) {
  const [size, setSize] = React.useState<ElementSize | null>(null);

  React.useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    const media = window.matchMedia(DESKTOP_QUERY);
    const measure = () =>
      setSize({
        width: element.clientWidth,
        height: element.clientHeight,
        isDesktop: media.matches,
      });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    media.addEventListener("change", measure);
    return () => {
      observer.disconnect();
      media.removeEventListener("change", measure);
    };
  }, [ref]);

  return size;
}

/**
 * Smoothed scroll progress through `target`; jumps to 1 with reduced motion.
 * Both start at 0 so the server and the first client render agree.
 */
export function useScrollDrive(
  target: React.RefObject<HTMLElement | null>,
  offset: UseScrollOptions["offset"],
): MotionValue<number> {
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target, offset });
  const smooth = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    mass: 0.6,
    restDelta: 0.0005,
  });
  const progress = useMotionValue(0);

  React.useEffect(() => {
    if (reduceMotion) {
      progress.set(1);
      return;
    }
    progress.set(smooth.get());
    return smooth.on("change", (value) => progress.set(value));
  }, [reduceMotion, smooth, progress]);

  return progress;
}
