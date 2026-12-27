/** Nativra — Pressable. Install: npx nativra-cli add pressable */
import React from "react";
import {
  Animated,
  Pressable as NativePressable,
  StyleSheet,
  View,
  type GestureResponderEvent,
  type LayoutChangeEvent,
  type PressableProps as NativePressableProps,
  type StyleProp,
  type ViewProps,
  type ViewStyle,
} from "react-native";
import { springTo, squashScale, useCount, useEnter, usePop, type PressFeedback } from "@/hooks/use-elastic";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

type MotionStyle = StyleProp<ViewStyle | ReturnType<typeof useEnter> | ReturnType<typeof usePop>>;

export interface PressableProps extends Omit<NativePressableProps, "style"> {
  /** Also takes the styles of useEnter and usePop. */
  style?: MotionStyle | ((state: { pressed: boolean }) => MotionStyle);
  /**
   * What a press looks like. "squash" (default) flattens a control and springs it back, "sink"
   * shrinks a large area such as a row or card slightly, "none" stays still.
   */
  feedback?: PressFeedback;
}

type PressableRef = React.ComponentRef<typeof NativePressable>;

// NativeWind turns className into styles where the JSX is written, so both of these are written
// here rather than left to Animated, whose web build NativeWind doesn't reach.
const Base = React.forwardRef<PressableRef, NativePressableProps>(function Base(props, ref) {
  return <NativePressable ref={ref} {...props} />;
});
const AnimatedPressable = Animated.createAnimatedComponent(Base);

const BaseView = React.forwardRef<React.ComponentRef<typeof View>, ViewProps>(function BaseView(props, ref) {
  return <View ref={ref} {...props} />;
});

/** Animated.View that also takes className on every platform. For useTravel, usePop and useArrive. */
export const MotionView = Animated.createAnimatedComponent(BaseView);

type MotionProps = Omit<ViewProps, "style"> & { style?: StyleProp<ViewStyle> };

/** A View that rises into place when it first appears. Siblings pass 0, 1, 2… as `order` to follow each other. */
export function Enter({ order, from, style, ...rest }: MotionProps & { order?: number; from?: number }) {
  // The movement comes first, so a part that is dimmed on purpose stays dimmed.
  return <MotionView style={[useEnter(order, from === undefined ? undefined : { from }), style]} {...rest} />;
}

/** A View that bounces each time `value` changes to something, and with `onMount` also when it first appears. */
export function Pop({ value, onMount, style, ...rest }: MotionProps & { value: unknown; onMount?: boolean }) {
  return <MotionView style={[style, usePop(value, onMount)]} {...rest} />;
}

/** Put it inside a Text: the digits roll up to their value. Give that Text the same accessibilityLabel. */
export function Count({ children }: { children: string }) {
  return <>{useCount(children)}</>;
}

/** A quick tap still shows the whole squash: it holds for at least this long. */
const MIN_HOLD_MS = 80;

/** React Native's Pressable with Nativra's press feel. Same props, plus `feedback`. */
export const Pressable = React.forwardRef<PressableRef, PressableProps>(function Pressable(
  { feedback = "squash", disabled, style, onPressIn, onPressOut, onLayout, ...rest },
  ref
) {
  const reduced = useReducedMotion();
  const still = reduced || feedback === "none" || Boolean(disabled);
  const [pressed, setPressed] = React.useState(false);
  const scaleX = React.useRef(new Animated.Value(1)).current;
  const scaleY = React.useRef(new Animated.Value(1)).current;
  const size = React.useRef({ width: 0, height: 0 });
  const pressedAt = React.useRef(0);
  const release = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const scaleTo = React.useCallback(
    (x: number, y: number, jump = false) => {
      clearTimeout(release.current);
      springTo(scaleX, x, jump);
      springTo(scaleY, y, jump);
    },
    [scaleX, scaleY]
  );

  // Disabled (or motion reduced) while held: let go.
  React.useEffect(() => {
    if (still) scaleTo(1, 1, true);
    return () => clearTimeout(release.current);
  }, [still, scaleTo]);

  const resolved = typeof style === "function" ? style({ pressed }) : style;
  const ownTransform = StyleSheet.flatten(resolved)?.transform;

  return (
    <AnimatedPressable
      ref={ref}
      disabled={disabled}
      onLayout={(e: LayoutChangeEvent) => {
        size.current = e.nativeEvent.layout;
        onLayout?.(e);
      }}
      onPressIn={(e: GestureResponderEvent) => {
        setPressed(true);
        if (!still) {
          pressedAt.current = Date.now();
          const { x, y } = squashScale(size.current.width, size.current.height, feedback);
          scaleTo(x, y);
        }
        onPressIn?.(e);
      }}
      onPressOut={(e: GestureResponderEvent) => {
        setPressed(false);
        if (!still) {
          clearTimeout(release.current);
          release.current = setTimeout(() => scaleTo(1, 1), Math.max(0, MIN_HOLD_MS - (Date.now() - pressedAt.current)));
        }
        onPressOut?.(e);
      }}
      style={[
        resolved,
        // With Reduce Motion a press only dims.
        pressed && reduced && feedback !== "none" ? styles.dimmed : null,
        feedback === "none" ? null : { transform: [...(Array.isArray(ownTransform) ? ownTransform : []), { scaleX }, { scaleY }] },
      ]}
      {...rest}
    />
  );
});

const styles = StyleSheet.create({
  dimmed: { opacity: 0.7 },
});
