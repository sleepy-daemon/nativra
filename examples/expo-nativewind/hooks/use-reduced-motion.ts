/** Nativra — useReducedMotion. Install: npx nativra-cli add use-reduced-motion */
import { useEffect, useState } from "react";
import { AccessibilityInfo } from "react-native";

/** The last known setting, so a component that mounts later starts with it instead of a flash of motion. */
let lastKnown = false;

/**
 * Tracks the device's OS-level "Reduce Motion" accessibility setting
 * in real time on iOS and Android.
 */
export function useReducedMotion(): boolean {
  const [reduceMotion, setReduceMotion] = useState(lastKnown);

  useEffect(() => {
    let mounted = true;

    AccessibilityInfo.isReduceMotionEnabled()
      .then((enabled) => {
        lastKnown = Boolean(enabled);
        if (mounted) setReduceMotion(lastKnown);
      })
      .catch(() => {
        // Fallback if unsupported
      });

    const subscription = AccessibilityInfo.addEventListener(
      "reduceMotionChanged",
      (enabled) => {
        lastKnown = Boolean(enabled);
        if (mounted) setReduceMotion(lastKnown);
      }
    );

    return () => {
      mounted = false;
      subscription.remove();
    };
  }, []);

  return reduceMotion;
}

