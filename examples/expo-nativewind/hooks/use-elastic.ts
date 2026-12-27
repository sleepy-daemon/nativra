/** Nativra — useElastic: the library's movement. Install: npx nativra-cli add use-elastic */
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Animated, Easing, I18nManager, Platform } from "react-native";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { themeStyle } from "@/hooks/use-theme-colors";

interface SpringTokens {
  /** How strongly things are pulled into place */
  readonly stiffness: number;
  /** How quickly the bounce dies out */
  readonly damping: number;
  /** How far a control flattens under a finger, in dp */
  readonly squash: number;
  /** How much a moving part lengthens at full speed (0.28 = 28%) */
  readonly stretch: number;
}

/** The spring in lib/themes/style.ts; a style file from before 0.5 has none, so it gets these. */
export const SPRING: SpringTokens = {
  stiffness: 400,
  damping: 21,
  squash: 5,
  stretch: 0.28,
  ...(themeStyle as { spring?: Partial<SpringTokens> }).spring,
};

const useNativeDriver = Platform.OS !== "web";

/** Springs a value to its target, or jumps there when motion is reduced. */
export function springTo(value: Animated.Value, toValue: number, reduced: boolean): void {
  if (reduced) {
    value.stopAnimation();
    value.setValue(toValue);
    return;
  }
  Animated.spring(value, { toValue, stiffness: SPRING.stiffness, damping: SPRING.damping, mass: 1, useNativeDriver }).start();
}

export type PressFeedback = "squash" | "sink" | "none";

/**
 * Scale of a pressed control. Squash gives way by a fixed distance, so a wide button and a small
 * chip feel equally soft; sink shrinks a large area evenly and only slightly.
 */
export function squashScale(width: number, height: number, feedback: PressFeedback): { x: number; y: number } {
  if (feedback === "none" || width <= 0 || height <= 0) return { x: 1, y: 1 };
  if (feedback === "sink") {
    const scale = 1 - Math.min(0.04, 7 / Math.max(width, height));
    return { x: scale, y: scale };
  }
  return {
    x: 1 + Math.min(SPRING.squash, width * 0.12) / width,
    y: 1 - Math.min(SPRING.squash, height * 0.24) / height,
  };
}

/**
 * Travel: a part that slides to a new place (a switch knob, the selected segment) and stretches
 * while it moves. `x` is the distance from the start edge; the direction flips right-to-left.
 * Pass the measured size as `layout`, so a resize repositions the part without animating it.
 */
export function useTravel(x: number, layout: number) {
  const reduced = useReducedMotion();
  const target = I18nManager.isRTL ? -x : x;
  const lead = useRef(new Animated.Value(target)).current;
  // Follows a little later; the gap between the two is the speed, which sets the stretch.
  const trail = useRef(new Animated.Value(target)).current;
  const lastLayout = useRef(layout);

  useLayoutEffect(() => {
    const jump = reduced || lastLayout.current !== layout;
    lastLayout.current = layout;
    springTo(lead, target, jump);
    if (jump) springTo(trail, target, true);
    else {
      Animated.spring(trail, {
        toValue: target,
        stiffness: SPRING.stiffness * 0.7,
        damping: SPRING.damping,
        mass: 1,
        useNativeDriver,
      }).start();
    }
  }, [lead, trail, target, layout, reduced]);

  return useMemo(() => {
    const gap = Animated.subtract(lead, trail);
    const byGap = (moving: number) =>
      gap.interpolate({ inputRange: [-12, 0, 12], outputRange: [moving, 1, moving], extrapolate: "clamp" });
    return {
      transform: [
        { translateX: lead },
        { scaleX: byGap(1 + SPRING.stretch) },
        { scaleY: byGap(1 / (1 + 0.7 * SPRING.stretch)) },
      ],
    };
  }, [lead, trail]);
}

/**
 * Pop: one bounce each time `value` changes to something (a new count, a tick appearing).
 * Changing to nothing (false, 0, "") stays still. So does the first render, unless `onMount` is set.
 */
export function usePop(value: unknown, onMount = false) {
  const reduced = useReducedMotion();
  const scale = useRef(new Animated.Value(1)).current;
  const last = useRef<unknown>(onMount ? undefined : value);

  useLayoutEffect(() => {
    if (last.current === value) return;
    last.current = value;
    if (!value || reduced) return;
    scale.setValue(0.7);
    springTo(scale, 1, false);
  }, [scale, value, reduced]);

  return useMemo(() => ({ transform: [{ scale }] }), [scale]);
}

/** Milliseconds between two siblings that enter one after another. */
const ENTER_STEP = 60;
/** Entrances use a softer spring than presses, so the eye can follow them. */
const ENTER_SOFTNESS = 0.35;
/** Rows from here on are off screen, or scroll into view later: they are simply there. */
const ENTER_LIMIT = 12;

/**
 * Enter: a part rises into place once, when it first appears. Siblings pass 0, 1, 2… as `order` to
 * follow each other. Set `ready` to false to wait, such as for an image to load.
 */
export function useEnter(order = 0, { ready = true, from = 24 }: { ready?: boolean; from?: number } = {}) {
  const reduced = useReducedMotion();
  const still = reduced || order >= ENTER_LIMIT;
  const progress = useRef(new Animated.Value(still && ready ? 1 : 0)).current;

  useEffect(() => {
    if (!ready) {
      progress.setValue(0);
      return;
    }
    if (still) {
      springTo(progress, 1, true);
      return;
    }
    const spring = Animated.spring(progress, {
      toValue: 1,
      stiffness: SPRING.stiffness * ENTER_SOFTNESS,
      damping: SPRING.damping * Math.sqrt(ENTER_SOFTNESS),
      mass: 1,
      delay: order * ENTER_STEP,
      useNativeDriver,
    });
    spring.start();
    return () => spring.stop();
  }, [progress, order, ready, still]);

  return useMemo(
    () => ({
      opacity: progress.interpolate({ inputRange: [0, 0.6], outputRange: [0, 1], extrapolate: "clamp" }),
      transform: [
        { translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [from, 0] }) },
        { scale: progress.interpolate({ inputRange: [0, 1], outputRange: [0.94, 1] }) },
      ],
    }),
    [progress, from]
  );
}

/** Shake: a short sideways wobble each time `problem` changes to something, such as an error message. */
export function useShake(problem: unknown) {
  const reduced = useReducedMotion();
  const x = useRef(new Animated.Value(0)).current;
  const last = useRef(problem);

  useEffect(() => {
    if (last.current === problem) return;
    last.current = problem;
    if (!problem || reduced) return;
    x.setValue(0);
    Animated.sequence(
      [-8, 6, -4, 2, 0].map((toValue) => Animated.timing(x, { toValue, duration: 55, easing: Easing.inOut(Easing.quad), useNativeDriver }))
    ).start();
  }, [x, problem, reduced]);

  return useMemo(() => ({ transform: [{ translateX: x }] }), [x]);
}

/** Goes from 0 to 1 and back for as long as `on` is set; stays at 0 when motion is reduced. */
export function useLoop(on = true, duration = 900): Animated.Value {
  const reduced = useReducedMotion();
  const beat = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!on || reduced) {
      springTo(beat, 0, true);
      return;
    }
    const to = (toValue: number) =>
      Animated.timing(beat, { toValue, duration, easing: Easing.inOut(Easing.quad), useNativeDriver, isInteraction: false });
    const loop = Animated.loop(Animated.sequence([to(1), to(0)]));
    loop.start();
    return () => loop.stop();
  }, [beat, on, duration, reduced]);

  return beat;
}

/** Pulse: a slow beat for something live, such as an unread dot. */
export function usePulse(on = true) {
  const beat = useLoop(on);
  return useMemo(
    () => ({
      opacity: beat.interpolate({ inputRange: [0, 1], outputRange: [1, 0.6] }),
      transform: [{ scale: beat.interpolate({ inputRange: [0, 1], outputRange: [1, 1.25] }) }],
    }),
    [beat]
  );
}

const COUNT_MS = 700;

/** Writes `amount` over the digits of `text`: ("$48,290", 512) is "$00,512". Works for any currency or grouping. */
export function rollDigits(text: string, amount: number): string {
  const size = text.replace(/\D/g, "").length;
  const digits = String(Math.round(amount)).padStart(size, "0").slice(-size);
  let i = 0;
  return text.replace(/\d/g, () => digits[i++] ?? "0");
}

/** Count: the digits in `text` roll up to their value, and later from one value to the next. */
export function useCount(text: string): string {
  const reduced = useReducedMotion();
  const digits = text.replace(/\D/g, "");
  // Longer numbers don't fit a JavaScript number.
  const still = reduced || digits === "" || digits.length > 15;
  const target = Number(digits);
  const current = useRef(0);
  const [amount, setAmount] = useState<number | null>(0);

  useLayoutEffect(() => {
    const start = current.current;
    if (still || start === target) {
      current.current = target;
      setAmount(null);
      return;
    }
    const began = Date.now();
    let frame = 0;
    const tick = () => {
      const time = Math.min(1, (Date.now() - began) / COUNT_MS);
      current.current = start + (target - start) * (1 - (1 - time) ** 3);
      setAmount(time === 1 ? null : current.current);
      if (time < 1) frame = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(frame);
  }, [target, still]);

  return amount === null || still ? text : rollDigits(text, amount);
}

/** Turn: half a turn while `on`, for a chevron that opens something. */
export function useTurn(on: boolean) {
  const reduced = useReducedMotion();
  const turn = useRef(new Animated.Value(on ? 1 : 0)).current;
  const last = useRef(on);

  useEffect(() => {
    if (last.current === on) return;
    last.current = on;
    springTo(turn, on ? 1 : 0, reduced);
  }, [turn, on, reduced]);

  return useMemo(
    () => ({ transform: [{ rotate: turn.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "180deg"] }) }] }),
    [turn]
  );
}

/**
 * Arrive: a sheet, dialog or toast springs in once from `from` dp below (negative: above) and
 * leaves faster, without a bounce. Render while `mounted`; `backdrop` fades the scrim.
 */
export function useArrive(visible: boolean, from = 90) {
  const reduced = useReducedMotion();
  const [mounted, setMounted] = useState(visible);
  const offset = useRef(new Animated.Value(from)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  if (visible && !mounted) setMounted(true);

  useEffect(() => {
    if (visible) {
      springTo(offset, 0, reduced);
      Animated.timing(opacity, { toValue: 1, duration: 120, useNativeDriver }).start();
      return;
    }
    Animated.parallel([
      Animated.timing(offset, { toValue: reduced ? 0 : from, duration: 140, useNativeDriver }),
      Animated.timing(opacity, { toValue: 0, duration: 140, useNativeDriver }),
    ]).start(({ finished }) => {
      if (!finished) return;
      offset.setValue(from);
      setMounted(false);
    });
  }, [visible, reduced, from, offset, opacity]);

  return useMemo(
    () => ({ mounted, panel: { opacity, transform: [{ translateY: offset }] }, backdrop: { opacity } }),
    [mounted, offset, opacity]
  );
}
