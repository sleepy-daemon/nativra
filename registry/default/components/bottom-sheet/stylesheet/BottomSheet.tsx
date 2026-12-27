import * as React from "react";
import {
  Keyboard,
  type KeyboardEvent,
  Modal,
  Platform,
  type StyleProp,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type ViewStyle,
} from "react-native";
import { elevation, scrim, sp, type ThemeColors, themeStyle, ts, useThemeColors } from "@/hooks/use-theme-colors";
import { Gesture, GestureDetector, GestureHandlerRootView } from "react-native-gesture-handler";
import Animated, {
  Extrapolation,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { SPRING } from "@/hooks/use-elastic";
import { Pressable } from "@/components/ui/Pressable";

/** A height as a percentage of the screen, greater than 0 and at most 100, e.g. "50%". */
export type SnapPoint = `${number}%`;

/** Text read by screen readers. Pass any of these to translate it. */
export interface BottomSheetLabels {
  handle: string;
  /** Hint on the handle when there are several snap points */
  resizeHint: string;
  /** Hint on the handle when there is a single height */
  dismissHint: string;
  dismiss: string;
  /** The sheet's height, as a whole percentage of the screen */
  height: (percent: number) => string;
}

const DEFAULT_LABELS: BottomSheetLabels = {
  handle: "Sheet grabber",
  resizeHint: "Adjust to resize the sheet",
  dismissHint: "Double-tap to dismiss",
  dismiss: "Dismiss",
  height: (percent) => `${percent}% of screen`,
};

export interface BottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  /** Heights as screen percentages, e.g. ["40%", "90%"]. Omit to fit the content. */
  snapPoints?: SnapPoint[];
  /** Snap point to open at, counted from the smallest (default: 0). */
  initialSnapIndex?: number;
  /** Called with the new index (0 is the smallest) when the user moves the sheet to another snap point. */
  onSnapChange?: (index: number) => void;
  /** Drag only from the handle and title. Set it when the content scrolls, so the two don't compete. */
  handleOnly?: boolean;
  labels?: Partial<BottomSheetLabels>;
  style?: StyleProp<ViewStyle>;
}

const SPRING_CONFIG = {
  // A sheet travels hundreds of dp: more damping keeps its bounce to a few dp.
  damping: SPRING.damping * 1.5,
  stiffness: SPRING.stiffness,
  mass: 1,
};

const CLOSE_SPRING_CONFIG = {
  ...SPRING_CONFIG,
  mass: SPRING_CONFIG.mass / 2,
};

const SHEET_BORDER_WIDTH = 1;
// A content-sized sheet never grows past this share of the screen.
const MAX_CONTENT_HEIGHT_RATIO = 0.9;
// How far ahead (in seconds) a release is projected at its current speed, so
// a fast flick carries the sheet to the next snap point or closes it.
const FLICK_PROJECTION = 0.15;
// Android's keyboard events carry no duration.
const KEYBOARD_FALLBACK_DURATION = 250;

const SNAP_POINT_PATTERN = /^\d+(\.\d+)?%$/;

/**
 * Converts snap points to fractions of the screen (0–1], sorted and
 * de-duplicated. Invalid entries are dropped with a dev warning; the type
 * catches most of them, but not "0%", "150%" or "-10%".
 */
function parseSnapPoints(snapPoints: readonly string[] | undefined): number[] {
  if (!snapPoints) return [];

  const fractions = new Set<number>();
  for (const point of snapPoints) {
    const value = SNAP_POINT_PATTERN.test(point) ? parseFloat(point) : NaN;

    if (value > 0 && value <= 100) {
      fractions.add(value / 100);
    } else if (__DEV__) {
      console.warn(
        `BottomSheet: ignoring snap point "${point}". Snap points must be percentages greater than 0% and at most 100%, e.g. "50%".`,
      );
    }
  }

  return [...fractions].sort((a, b) => a - b);
}

export function BottomSheet({
  isOpen,
  onClose,
  title,
  children,
  snapPoints,
  initialSnapIndex = 0,
  onSnapChange,
  handleOnly = false,
  labels: labelOverrides,
  style,
}: BottomSheetProps) {
  const c = useThemeColors();
  const styles = React.useMemo(() => createStyles(c), [c]);

  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const screenHeight = useWindowDimensions().height;

  const [visible, setVisible] = React.useState(isOpen);
  // Natural height of the sheet's content (handle, title, children, padding).
  // Reset on close so a reopen measures the current content.
  const [contentHeight, setContentHeight] = React.useState(0);
  // Snap point the sheet rests at, for screen readers.
  const [snapIndex, setSnapIndex] = React.useState(0);
  // The same index for effects, which must not re-run when it changes.
  const restIndex = React.useRef(0);
  // Bumped with every drag that asks to close, so a sheet its parent keeps open springs back.
  const [closeRequests, setCloseRequests] = React.useState(0);
  const [keyboardOverlap, setKeyboardOverlap] = React.useState(0);
  // True between the start of the open animation and the start of the close animation.
  const presented = React.useRef(false);
  // True while the close animation runs, until the sheet unmounts.
  const closing = React.useRef(false);
  const rootRef = React.useRef<React.ComponentRef<typeof View>>(null);

  // Keyed on the joined string so an inline snapPoints array doesn't re-parse
  // (and re-warn) on every render.
  const snapPointsKey = snapPoints?.join("|");
  const snapFractions = React.useMemo(
    () => parseSnapPoints(snapPointsKey?.split("|")),
    [snapPointsKey],
  );
  // With no valid snap points the sheet fits its content.
  const fitsContent = snapFractions.length === 0;

  const points = React.useMemo(() => {
    if (fitsContent) {
      if (contentHeight === 0) return null;
      return [Math.min(contentHeight + SHEET_BORDER_WIDTH, screenHeight * MAX_CONTENT_HEIGHT_RATIO)];
    }

    return snapFractions.map((fraction) => screenHeight * fraction);
  }, [fitsContent, snapFractions, screenHeight, contentHeight]);

  // Bounds content-sized content, so a ScrollView in it scrolls instead of growing past the sheet.
  const maxContentHeight =
    Math.min(screenHeight * MAX_CONTENT_HEIGHT_RATIO, screenHeight - keyboardOverlap) - SHEET_BORDER_WIDTH;

  // While not presented the sheet is parked below the screen, so a frame
  // rendered before the open animation starts never shows it.
  const height = useSharedValue(0);
  const translateY = useSharedValue(screenHeight);
  const startHeight = useSharedValue(0);
  const startTranslateY = useSharedValue(0);
  const backdropOpacity = useSharedValue(0);
  const isClosing = useSharedValue(false);
  // True while the user is dragging the sheet.
  const isDragging = useSharedValue(false);
  // How far the keyboard overlaps the sheet's window.
  const keyboardOffset = useSharedValue(0);
  // The gesture worklet reads snap points from here so it never sees stale values.
  const snapHeights = useSharedValue<number[]>(points ?? []);

  React.useEffect(() => {
    snapHeights.value = points ?? [];
  }, [points, snapHeights]);

  const restAt = React.useCallback((index: number) => {
    restIndex.current = index;
    setSnapIndex(index);
  }, []);

  const changeSnap = (index: number) => {
    if (index === restIndex.current) return;
    restAt(index);
    onSnapChange?.(index);
  };

  const closeFromDrag = () => {
    onClose();
    setCloseRequests((n) => n + 1);
  };

  const handleClosed = React.useCallback(() => {
    closing.current = false;
    setVisible(false);
    setContentHeight(0);
    setKeyboardOverlap(0);
    restAt(0);
  }, [restAt]);

  /* Animated Styles */
  // The dependency arrays matter only on the web without the worklets Babel plugin.
  const animatedStyle = useAnimatedStyle(() => ({
    // Above the keyboard there is less room; the sheet shrinks rather than
    // pushing its top off-screen.
    height: Math.min(height.value, screenHeight - keyboardOffset.value),
    transform: [{ translateY: translateY.value - keyboardOffset.value }],
  }), [screenHeight, height, translateY, keyboardOffset]);

  const animatedBackdropStyle = useAnimatedStyle(() => ({
    opacity: backdropOpacity.value,
  }), [backdropOpacity]);

  /* Pan Gesture */
  // Gesture.Pan() rather than Gesture Handler 3's usePanGesture: Expo SDKs before 58 ship version 2.
  // onUpdate and onEnd only run once the pan has activated, so a tap on
  // the sheet (e.g. on a button inside it) never moves it or the backdrop.
  // Above the lowest snap point a drag resizes the sheet; below it the sheet
  // keeps that height and slides down instead, so dragging towards close never
  // re-lays out the content and the backdrop fades over the sheet's full height.
  const panGesture = Gesture.Pan()
    // Vertical drags only: a sideways one belongs to the content (a slider, a horizontal list).
    .activeOffsetY([-10, 10])
    .failOffsetX([-15, 15])
    .onBegin(() => {
      startHeight.value = height.value;
      startTranslateY.value = translateY.value;
    })
    .onStart(() => {
      isDragging.value = true;
    })
    .onFinalize(() => {
      isDragging.value = false;
    })
    .onUpdate((e) => {
      const heights = snapHeights.value;
      if (isClosing.value || heights.length === 0) return;

      const minHeight = heights[0];
      // How much of the sheet the drag would leave on screen.
      const shown = startHeight.value - startTranslateY.value - e.translationY;

      if (shown >= minHeight) {
        height.value = Math.min(screenHeight, shown);
        translateY.value = 0;
      } else {
        height.value = minHeight;
        translateY.value = Math.min(minHeight, minHeight - shown);
      }

      backdropOpacity.value = interpolate(
        translateY.value,
        [0, minHeight],
        [1, 0],
        Extrapolation.CLAMP,
      );
    })
    .onEnd((e) => {
      const heights = snapHeights.value;
      if (isClosing.value || heights.length === 0) return;

      // Where the sheet would come to rest if it kept moving at release speed.
      const projected = height.value - translateY.value - e.velocityY * FLICK_PROJECTION;

      if (projected < heights[0] * 0.5) {
        runOnJS(closeFromDrag)();
        return;
      }

      // Find nearest snap point
      let nearestIndex = 0;
      let nearestDistance = Math.abs(projected - heights[0]);

      for (let i = 1; i < heights.length; i++) {
        const distance = Math.abs(projected - heights[i]);

        if (distance < nearestDistance) {
          nearestDistance = distance;
          nearestIndex = i;
        }
      }

      // Animate sheet to nearest snap point, carrying the release speed into
      // whichever value the drag was moving.
      const sliding = translateY.value > 0;
      height.value = withSpring(heights[nearestIndex], { ...SPRING_CONFIG, velocity: sliding ? 0 : -e.velocityY });
      translateY.value = withSpring(0, { ...SPRING_CONFIG, velocity: sliding ? e.velocityY : 0 });
      backdropOpacity.value = withSpring(1, SPRING_CONFIG);
      runOnJS(changeSnap)(nearestIndex);
    });

  /* Accessibility */
  const hasSnapPoints = points !== null && points.length > 1;

  const snapTo = (index: number) => {
    if (!points || index < 0 || index >= points.length) return;

    height.value = withSpring(points[index], SPRING_CONFIG);
    backdropOpacity.value = withSpring(1, SPRING_CONFIG);
    changeSnap(index);
  };

  const onHandleAccessibilityAction = (actionName: string) => {
    switch (actionName) {
      case "increment":
        snapTo(snapIndex + 1);
        break;
      case "decrement":
        snapTo(snapIndex - 1);
        break;
      case "activate":
      case "dismiss":
        onClose();
        break;
    }
  };

  /* Keyboard */
  React.useEffect(() => {
    if (!visible) return;

    const onShow = (e: KeyboardEvent) => {
      const duration = e.duration || KEYBOARD_FALLBACK_DURATION;

      // Lift by the overlap with the sheet's window rather than the keyboard's
      // height, so a window the OS already shrank isn't lifted twice.
      rootRef.current?.measureInWindow((_x, y, _width, windowHeight) => {
        const overlap = Math.max(0, y + windowHeight - e.endCoordinates.screenY);
        keyboardOffset.value = withTiming(overlap, { duration });
        setKeyboardOverlap(overlap);
      });
    };

    const onHide = (e: KeyboardEvent | undefined) => {
      setKeyboardOverlap(0);
      keyboardOffset.value = withTiming(0, { duration: e?.duration || KEYBOARD_FALLBACK_DURATION });
    };

    // iOS sends "will" events as the keyboard starts moving, so the sheet moves
    // with it; Android only sends "did" events.
    const ios = Platform.OS === "ios";
    const showSub = Keyboard.addListener(ios ? "keyboardWillShow" : "keyboardDidShow", onShow);
    const hideSub = Keyboard.addListener(ios ? "keyboardWillHide" : "keyboardDidHide", onHide);

    return () => {
      showSub.remove();
      hideSub.remove();
      keyboardOffset.value = 0;
    };
  }, [visible, keyboardOffset]);

  /* Open and close animations */
  React.useEffect(() => {
    if (isOpen) {
      // Mount the modal first; the sheet stays off-screen until it is measured.
      if (!visible) {
        setVisible(true);
        return;
      }
      if (points === null) return;

      if (!presented.current) {
        presented.current = true;
        closing.current = false;
        isClosing.value = false;
        const index = Math.max(0, Math.min(initialSnapIndex, points.length - 1));
        restAt(index);

        // Size the sheet before it slides in, then start it just below the
        // screen edge (or wherever an interrupted close left it).
        height.value = points[index];
        translateY.value = Math.min(translateY.value, points[index]);
        translateY.value = withSpring(0, SPRING_CONFIG);
        backdropOpacity.value = withTiming(1, { duration: 200 });
      } else if (!isDragging.value) {
        // The content or screen changed size while open, or a drag asked to close and the parent
        // kept the sheet open: settle at the snap point. Skipped mid-drag so it doesn't fight the
        // finger; the release snaps to the updated heights instead.
        const index = Math.min(restIndex.current, points.length - 1);
        if (index !== restIndex.current) restAt(index);
        height.value = withSpring(points[index], SPRING_CONFIG);
        translateY.value = withSpring(0, SPRING_CONFIG);
        backdropOpacity.value = withTiming(1, { duration: 200 });
      }
    } else if (presented.current) {
      presented.current = false;
      closing.current = true;
      isClosing.value = true;
      Keyboard.dismiss();

      backdropOpacity.value = withTiming(0, { duration: 100 });
      translateY.value = withSpring(height.value, CLOSE_SPRING_CONFIG, (finished) => {
        if (finished) {
          translateY.value = screenHeight;
          runOnJS(handleClosed)();
        }
      });
    } else if (visible && !closing.current) {
      // Closed before the open animation started. Not while the close
      // animation runs: a content-sized sheet re-runs this effect when its
      // content resizes (e.g. the parent resetting its form on close), and
      // unmounting here would cut the animation short.
      handleClosed();
    }
  }, [isOpen, visible, points, closeRequests, initialSnapIndex, screenHeight, height, translateY, backdropOpacity, isClosing, isDragging, restAt, handleClosed]);

  if (!visible) return null;

  const currentFraction = snapFractions[Math.min(snapIndex, snapFractions.length - 1)] ?? 0;
  // One View, so a gesture can attach to it (collapsable: Android must not flatten it away).
  const header = (
    <View collapsable={false}>
      {/* Grab Handle: resizes between snap points and dismisses for screen readers. */}
      <View
        style={styles.handleContainer}
        accessible
        accessibilityRole={hasSnapPoints ? "adjustable" : "button"}
        accessibilityLabel={labels.handle}
        accessibilityHint={hasSnapPoints ? labels.resizeHint : labels.dismissHint}
        accessibilityValue={
          hasSnapPoints ? { text: labels.height(Math.round(currentFraction * 100)) } : undefined
        }
        accessibilityActions={[
          ...(hasSnapPoints ? [{ name: "increment" }, { name: "decrement" }] : [{ name: "activate" }]),
          { name: "dismiss", label: labels.dismiss },
        ]}
        onAccessibilityAction={(event) => onHandleAccessibilityAction(event.nativeEvent.actionName)}
      >
        <View style={styles.handle} />
      </View>

      {title && (
        <Text style={styles.titleText} accessibilityRole="header">
          {title}
        </Text>
      )}
    </View>
  );

  const panel = (
    <Animated.View style={[styles.sheet, animatedStyle, style]}>
      <View style={styles.underlay} />
      {/* Clips content while the sheet is shorter than it; kept off the
          shadowed panel so iOS still draws the shadow. */}
      <View style={styles.clip}>
        {/* Content-sized: reports its natural height, whatever height the sheet is animated to.
            With snap points: never taller than the sheet. Either way a ScrollView inside scrolls. */}
        <View
          style={[styles.content, fitsContent ? { maxHeight: maxContentHeight } : { flexShrink: 1 }]}
          onLayout={(event) => {
            const measured = event.nativeEvent.layout.height;
            setContentHeight((prev) => (Math.abs(prev - measured) < 0.5 ? prev : measured));
          }}
        >
          {handleOnly ? <GestureDetector gesture={panGesture}>{header}</GestureDetector> : header}

          {children}
        </View>
      </View>
    </Animated.View>
  );

  return (
    <Modal transparent visible={visible} onRequestClose={onClose}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        {/* accessibilityViewIsModal: VoiceOver stays inside the sheet, like Dialog and Select.
            onAccessibilityEscape: the VoiceOver two-finger scrub dismisses it. */}
        <View
          ref={rootRef}
          style={styles.backdrop}
          accessibilityViewIsModal
          onAccessibilityEscape={onClose}
        >
          {/* Animated Backdrop */}
          <Animated.View
            pointerEvents="none"
            style={[StyleSheet.absoluteFill, { backgroundColor: scrim() }, animatedBackdropStyle]}
          />

          {/* Backdrop Dismiss: hidden from screen readers, which dismiss from the handle instead. */}
          <Pressable feedback="none"
            accessible={false}
            importantForAccessibility="no"
            style={StyleSheet.absoluteFill}
            onPress={onClose}
          />

          {/* Sheet Content Panel */}
          {handleOnly ? panel : <GestureDetector gesture={panGesture}>{panel}</GestureDetector>}
        </View>
      </GestureHandlerRootView>
    </Modal>
  );
}

const createStyles = (c: ThemeColors) => StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: "flex-end",
  },
  sheet: {
    width: "100%",
    borderTopLeftRadius: themeStyle.radius.surface,
    borderTopRightRadius: themeStyle.radius.surface,
    borderTopWidth: SHEET_BORDER_WIDTH,
    borderColor: c.border,
    backgroundColor: c.background,
    ...elevation("overlay"),
    shadowOffset: { width: 0, height: -themeStyle.shadow.overlay.offsetY },
  },
  // Below the screen edge: covers the gap when the spring lifts the sheet past its place.
  underlay: { position: "absolute", top: "100%", left: 0, right: 0, height: 80, backgroundColor: c.background },
  clip: {
    flex: 1,
    overflow: "hidden",
    borderTopLeftRadius: themeStyle.radius.surface,
    borderTopRightRadius: themeStyle.radius.surface,
  },
  content: {
    padding: sp(24),
    paddingBottom: sp(40),
  },
  handleContainer: {
    alignItems: "center",
    marginBottom: 16,
  },
  handle: {
    width: 44,
    height: 5,
    borderRadius: 9999,
    backgroundColor: c.input,
  },
  titleText: {
    fontSize: ts(17),
    fontWeight: themeStyle.fontWeight.title,
    color: c.foreground,
    marginBottom: 16,
  },
});
