/** Nativra — TimePicker (StyleSheet). Install: npx nativra-cli add time-picker */
import React from "react";
import {
  Animated,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type AccessibilityActionEvent,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { ChevronDown, ChevronUp, Clock } from "lucide-react-native";
import { type ThemeColors, alpha, field, sp, surface, themeStyle, ts, useThemeColors } from "@/hooks/use-theme-colors";
import { springTo, useTurn } from "@/hooks/use-elastic";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { Enter, MotionView, Pop, Pressable } from "@/components/ui/Pressable";

export interface TimePickerProps {
  label?: string;
  /**
   * wheel: scrolling columns (default). field: a form field that opens the wheel. slots: a grid of
   * times to choose from. stepper: up and down buttons. clock: a dial for the hour, then the minute.
   */
  layout?: "wheel" | "field" | "slots" | "stepper" | "clock";
  /** Controlled value, 24-hour "HH:mm" ("" for none) */
  value?: string;
  /** Starting value when uncontrolled, "HH:mm" (default: "09:00") */
  defaultValue?: string;
  onChange?: (time: string) => void;
  /** The times the slots layout offers, "HH:mm" (default: every half hour from 09:00 to 17:00) */
  slots?: string[];
  /** Minutes between options (default 5). A value off the step is still shown. The clock shows multiples of 5. */
  minuteStep?: number;
  /** 12 shows AM/PM; 24 shows 0-23. Default: the device locale's convention. */
  hourCycle?: 12 | 24;
  disabled?: boolean;
  /** Text for another language; anything left out stays English. */
  labels?: Partial<TimePickerLabels>;
  style?: StyleProp<ViewStyle>;
}

export interface TimePickerLabels {
  /** Column names screen readers announce. */
  hour: string;
  minute: string;
  period: string;
  am: string;
  pm: string;
  /** Shown in the field while there is no value. */
  placeholder: string;
}

const DEFAULT_LABELS: TimePickerLabels = {
  hour: "Hour",
  minute: "Minute",
  period: "AM or PM",
  am: "AM",
  pm: "PM",
  placeholder: "Select time",
};

export interface WheelOption {
  value: number;
  label: string;
}

const ROW = 44;
const VISIBLE = 5;
/** Clock dial: its size, the size of a number, and how far from the middle the two rings are. */
const DIAL = 272;
const MARK = 40;
const OUTER = 114;
const INNER = 74;
const pad = (n: number) => String(n).padStart(2, "0");

/** "HH:mm" -> minutes since midnight, or null when malformed. */
function parse(time: string | undefined): number | null {
  const m = /^(\d{1,2}):(\d{2})$/.exec(time ?? "");
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  return h < 24 && min < 60 ? h * 60 + min : null;
}
const format = (total: number) => `${pad(Math.floor(total / 60))}:${pad(total % 60)}`;
const DEFAULT_SLOTS = Array.from({ length: 17 }, (_, i) => format(9 * 60 + i * 30));

/**
 * The device locale's clock. Some engines leave `hourCycle` out of resolvedOptions(), so this
 * falls back to `hour12`, then to how 13:00 is formatted ("13" means a 24-hour clock).
 */
function localeHourCycle(): 12 | 24 {
  try {
    const format = new Intl.DateTimeFormat(undefined, { hour: "numeric" });
    const { hourCycle, hour12 } = format.resolvedOptions();
    if (hourCycle) return hourCycle === "h23" || hourCycle === "h24" ? 24 : 12;
    if (typeof hour12 === "boolean") return hour12 ? 12 : 24;
    return /13/.test(format.format(new Date(2000, 0, 1, 13))) ? 24 : 12;
  } catch {
    return 12;
  }
}

export function TimePicker({
  label,
  layout = "wheel",
  value,
  defaultValue = "09:00",
  onChange,
  slots = DEFAULT_SLOTS,
  minuteStep = 5,
  hourCycle,
  disabled = false,
  labels: labelOverrides,
  style,
}: TimePickerProps) {
  const c = useThemeColors();
  const styles = React.useMemo(() => createStyles(c), [c]);
  const labels = { ...DEFAULT_LABELS, ...labelOverrides };
  const cycle = React.useMemo(() => hourCycle ?? localeHourCycle(), [hourCycle]);
  const [internal, setInternal] = React.useState(() => parse(defaultValue) ?? 9 * 60);
  const [open, setOpen] = React.useState(false);
  const turn = useTurn(open);
  // The chosen time, or null when the controlled value is empty; the wheels then start at `internal`.
  const picked = value !== undefined ? parse(value) : internal;
  const total = picked ?? internal;
  const h24 = Math.floor(total / 60);
  const minute = total % 60;
  const pm = h24 >= 12;

  const set = (next: number) => {
    const wrapped = ((next % 1440) + 1440) % 1440;
    if (wrapped === picked) return;
    if (value === undefined) setInternal(wrapped);
    onChange?.(format(wrapped));
  };

  const hours: WheelOption[] =
    cycle === 24
      ? Array.from({ length: 24 }, (_, h) => ({ value: h, label: pad(h) }))
      : Array.from({ length: 12 }, (_, i) => ({ value: i === 0 ? 12 : i, label: String(i === 0 ? 12 : i) }));
  const step = Math.min(60, Math.max(1, Math.floor(minuteStep)));
  const minuteValues = Array.from({ length: Math.ceil(60 / step) }, (_, i) => i * step);
  if (!minuteValues.includes(minute)) minuteValues.push(minute);
  const minutes: WheelOption[] = minuteValues.sort((a, b) => a - b).map((m) => ({ value: m, label: pad(m) }));
  const periods: WheelOption[] = [
    { value: 0, label: labels.am },
    { value: 1, label: labels.pm },
  ];

  const hourShown = cycle === 24 ? h24 : h24 % 12 === 0 ? 12 : h24 % 12;
  const selectHour = (h: number) => set((cycle === 24 ? h : (h % 12) + (pm ? 12 : 0)) * 60 + minute);
  const selectMinute = (m: number) => set(h24 * 60 + m);
  const selectPeriod = (p: number) => set(((h24 % 12) + (p ? 12 : 0)) * 60 + minute);
  const display = (time: number) => {
    const h = Math.floor(time / 60);
    return cycle === 24 ? format(time) : `${h % 12 || 12}:${pad(time % 60)} ${h >= 12 ? labels.pm : labels.am}`;
  };

  const wheel = (
    <Wheel disabled={disabled} timeOrder>
      <WheelColumn label={labels.hour} options={hours} selected={hourShown} onSelect={selectHour} disabled={disabled} />
      <Text style={styles.colon}>:</Text>
      <WheelColumn label={labels.minute} options={minutes} selected={minute} onSelect={selectMinute} disabled={disabled} />
      {cycle === 12 ? (
        <WheelColumn label={labels.period} options={periods} selected={pm ? 1 : 0} onSelect={selectPeriod} disabled={disabled} />
      ) : null}
    </Wheel>
  );
  const periodSwitch =
    cycle === 12 ? <PeriodSwitch label={labels.period} options={periods} selected={pm ? 1 : 0} onSelect={selectPeriod} disabled={disabled} /> : null;
  const text = picked === null ? labels.placeholder : display(picked);

  return (
    <View style={[styles.wrap, style]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}

      {layout === "wheel" ? wheel : null}

      {layout === "field" ? (
        <>
          <Pressable
            onPress={() => setOpen(!open)}
            disabled={disabled}
            accessibilityRole="button"
            accessibilityLabel={label ? `${label}: ${text}` : text}
            accessibilityState={{ expanded: open, disabled }}
            style={[styles.trigger, field(c, open), disabled && styles.disabled]}
          >
            <Clock size={ts(18)} color={c["muted-foreground"]} />
            <Text style={[styles.triggerText, picked === null && styles.muted]}>{text}</Text>
            <MotionView style={turn}>
              <ChevronDown size={18} color={c["muted-foreground"]} />
            </MotionView>
          </Pressable>
          {open ? <Enter from={-10}>{wheel}</Enter> : null}
        </>
      ) : null}

      {layout === "slots" ? (
        <View accessibilityRole="radiogroup" accessibilityLabel={label} style={[styles.slots, disabled && styles.disabled]}>
          {Array.from({ length: Math.ceil(slots.length / 3) }, (_, row) => (
            <Enter key={row} order={row} style={styles.slotRow}>
              {[0, 1, 2].map((column) => {
                const slot = parse(slots[row * 3 + column]);
                if (slot === null) return <View key={column} style={styles.slotGap} />;
                const active = slot === picked;
                return (
                  <Pressable
                    key={column}
                    disabled={disabled}
                    onPress={() => set(slot)}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: active, disabled }} aria-checked={active}
                    style={[styles.slot, active && styles.active]}
                  >
                    <Text
                      style={[styles.slotText, active && styles.activeText]}
                    >
                      {display(slot)}
                    </Text>
                  </Pressable>
                );
              })}
            </Enter>
          ))}
        </View>
      ) : null}

      {layout === "stepper" ? (
        <View
          style={[styles.stepper, disabled && styles.disabled]}
        >
          <Stepper label={labels.hour} text={cycle === 24 ? pad(h24) : String(hourShown)} onStep={(d) => set(total + d * 60)} disabled={disabled} />
          <Text style={styles.bigColon}>:</Text>
          {/* Lands on the next step, so 18:47 goes to 18:50 and not 18:52. */}
          <Stepper
            label={labels.minute}
            text={pad(minute)}
            onStep={(d) => set((d > 0 ? Math.floor(total / step) + 1 : Math.ceil(total / step) - 1) * step)}
            disabled={disabled}
          />
          {periodSwitch}
        </View>
      ) : null}

      {layout === "clock" ? (
        <ClockDial
          labels={labels}
          cycle={cycle}
          hour={cycle === 24 ? h24 : hourShown}
          minute={minute}
          // Numbers between two marks would not fit a finger: the dial has the multiples of 5.
          minutes={Array.from({ length: 12 }, (_, i) => i * 5).filter((m) => m % step === 0 || step < 5)}
          onHour={selectHour}
          onMinute={selectMinute}
          disabled={disabled}
        >
          {periodSwitch}
        </ClockDial>
      ) : null}
    </View>
  );
}

/** The tinted card around wheel columns, with the highlight on the middle row. */
export function Wheel({ disabled = false, timeOrder = false, children }: { disabled?: boolean; /** Hour before minute in right-to-left languages too. */ timeOrder?: boolean; children: React.ReactNode }) {
  const c = useThemeColors();
  const styles = React.useMemo(() => createStyles(c), [c]);
  return (
    <View
      style={[styles.card, timeOrder && styles.timeOrder, disabled && styles.disabled]}
    >
      <View
        pointerEvents="none"
        style={styles.highlight}
      />
      {children}
    </View>
  );
}

export interface WheelColumnProps {
  label: string;
  options: WheelOption[];
  selected: number;
  onSelect: (value: number) => void;
  disabled?: boolean;
  width?: number;
}

/** One scrollable column. Screen readers see a single adjustable control (swipe up/down). */
export function WheelColumn({ label, options, selected, onSelect, disabled = false, width = 64 }: WheelColumnProps) {
  const c = useThemeColors();
  const styles = React.useMemo(() => createStyles(c), [c]);
  const scroll = React.useRef<React.ComponentRef<typeof ScrollView>>(null);
  const index = Math.max(0, options.findIndex((o) => o.value === selected));
  const first = React.useRef(true);

  // Keep the selected option in the middle row, also when the list around it changes.
  React.useEffect(() => {
    scroll.current?.scrollTo({ y: index * ROW, animated: !first.current });
    first.current = false;
  }, [index, options.length]);

  const settleAt = (y: number) => {
    const next = options[Math.min(options.length - 1, Math.max(0, Math.round(y / ROW)))];
    if (next && next.value !== selected) onSelect(next.value);
  };

  return (
    <View
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={label}
      accessibilityValue={{ text: options[index]?.label ?? "" }}
      accessibilityState={{ disabled }}
      accessibilityActions={ADJUST}
      onAccessibilityAction={(e) => {
        const next = options[(index + adjustment(e) + options.length) % options.length];
        if (!disabled && next) onSelect(next.value);
      }}
      style={{ width, height: ROW * VISIBLE }}
    >
      <ScrollView
        ref={scroll}
        showsVerticalScrollIndicator={false}
        scrollEnabled={!disabled}
        snapToInterval={ROW}
        decelerationRate="fast"
        nestedScrollEnabled
        // Padding lets the first and last options reach the middle row.
        contentContainerStyle={{ paddingVertical: ROW * Math.floor(VISIBLE / 2) }}
        onMomentumScrollEnd={(e) => settleAt(e.nativeEvent.contentOffset.y)}
        // A slow drag that is let go without a flick has no momentum phase.
        onScrollEndDrag={(e) => {
          if (Math.abs(e.nativeEvent.velocity?.y ?? 0) < 0.05) settleAt(e.nativeEvent.contentOffset.y);
        }}
      >
        {options.map((o) => {
          const active = o.value === selected;
          return (
            <Pressable
              key={o.value}
              disabled={disabled}
              onPress={() => onSelect(o.value)}
              accessibilityRole="button"
              accessibilityLabel={o.label}
              style={styles.option}
            >
              <Text
                numberOfLines={1}
                style={[styles.optionText, active && styles.optionActive]}
              >
                {o.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const ADJUST = [{ name: "increment" }, { name: "decrement" }];
const adjustment = (e: AccessibilityActionEvent) => (e.nativeEvent.actionName === "increment" ? 1 : e.nativeEvent.actionName === "decrement" ? -1 : 0);

/** A large number between an up and a down button. Screen readers see a single adjustable control. */
function Stepper({ label, text, onStep, disabled }: { label: string; text: string; onStep: (delta: number) => void; disabled: boolean }) {
  const c = useThemeColors();
  const styles = React.useMemo(() => createStyles(c), [c]);
  const button = (delta: number, Icon: typeof ChevronUp) => (
    <Pressable
      onPress={() => onStep(delta)}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={`${label} ${delta > 0 ? "+" : "-"}`}
      style={styles.stepButton}
    >
      <Icon size={22} color={c.primary} />
    </Pressable>
  );
  return (
    <View
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={label}
      accessibilityValue={{ text }}
      accessibilityState={{ disabled }}
      accessibilityActions={ADJUST}
      onAccessibilityAction={(e) => {
        const delta = adjustment(e);
        if (!disabled && delta !== 0) onStep(delta);
      }}
      style={styles.stepColumn}
    >
      {button(1, ChevronUp)}
      <Pop value={text}>
        <Text style={styles.big}>{text}</Text>
      </Pop>
      {button(-1, ChevronDown)}
    </View>
  );
}

/** AM above PM. */
function PeriodSwitch({ label, options, selected, onSelect, disabled }: { label: string; options: WheelOption[]; selected: number; onSelect: (value: number) => void; disabled: boolean }) {
  const c = useThemeColors();
  const styles = React.useMemo(() => createStyles(c), [c]);
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={styles.periods}>
      {options.map((o) => {
        const active = o.value === selected;
        return (
          <Pressable
            key={o.value}
            onPress={() => onSelect(o.value)}
            disabled={disabled}
            accessibilityRole="radio"
            accessibilityState={{ checked: active, disabled }} aria-checked={active}
            style={[styles.period, active && styles.active]}
          >
            <Text style={[styles.periodText, active && styles.activeText]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

interface ClockDialProps {
  labels: TimePickerLabels;
  cycle: 12 | 24;
  hour: number;
  minute: number;
  minutes: number[];
  onHour: (hour: number) => void;
  onMinute: (minute: number) => void;
  disabled: boolean;
  children: React.ReactNode;
}

/** Swings the hand to `degrees` the short way round. */
function useHand(degrees: number) {
  const reduced = useReducedMotion();
  const angle = React.useRef(new Animated.Value(degrees)).current;
  const target = React.useRef(degrees);

  React.useEffect(() => {
    target.current += ((((degrees - target.current + 180) % 360) + 360) % 360) - 180;
    springTo(angle, target.current, reduced);
  }, [angle, degrees, reduced]);

  return React.useMemo(() => angle.interpolate({ inputRange: [0, 360], outputRange: ["0deg", "360deg"] }), [angle]);
}

/** A dial: tap the hour, and it turns to the minutes. A 24-hour clock has a second ring inside. */
function ClockDial({ labels, cycle, hour, minute, minutes, onHour, onMinute, disabled, children }: ClockDialProps) {
  const c = useThemeColors();
  const styles = React.useMemo(() => createStyles(c), [c]);
  const [unit, setUnit] = React.useState<"hour" | "minute">("hour");
  const isHour = unit === "hour";
  // The outer ring has 1-12, and the inner one 13-23 and 00.
  const inner = (h: number) => cycle === 24 && (h === 0 || h > 12);
  const marks = isHour ? Array.from({ length: cycle }, (_, i) => (cycle === 24 ? i : i + 1)) : minutes;
  const turnOf = (mark: number) => (isHour ? (mark % 12) / 12 : mark / 60);
  const current = isHour ? hour : minute;
  const length = isHour && inner(hour) ? INNER : OUTER;
  const rotate = useHand(turnOf(current) * 360);

  return (
    <View style={[styles.clock, disabled && styles.disabled]}>
      <View style={styles.clockHeader}>
        {(["hour", "minute"] as const).map((u, i) => (
          <React.Fragment key={u}>
            {i === 1 ? <Text style={styles.bigColon}>:</Text> : null}
            <Pressable
              onPress={() => setUnit(u)}
              disabled={disabled}
              accessibilityRole="tab"
              accessibilityLabel={`${labels[u]}, ${u === "hour" ? hour : minute}`}
              accessibilityState={{ selected: unit === u, disabled }} aria-selected={unit === u}
              style={[styles.unit, unit === u && styles.active]}
            >
              <Text
                style={[styles.big, unit === u && styles.activeText]}
              >
                {u === "hour" && cycle === 12 ? hour : pad(u === "hour" ? hour : minute)}
              </Text>
            </Pressable>
          </React.Fragment>
        ))}
        {children}
      </View>

      <View
        accessibilityRole="radiogroup"
        accessibilityLabel={labels[unit]}
        style={styles.dial}
      >
        {/* The hand: a full-height box turned around the middle, with the line in its top half. */}
        <MotionView pointerEvents="none" style={[styles.hand, { transform: [{ rotate }] }]}>
          <View style={[styles.handLine, { marginTop: DIAL / 2 - length, height: length }]} />
          <View style={[styles.handEnd, { top: DIAL / 2 - length - MARK / 2 }]} />
          <View style={styles.handPin} />
        </MotionView>
        {marks.map((mark) => {
          const angle = turnOf(mark) * 2 * Math.PI;
          const radius = isHour && inner(mark) ? INNER : OUTER;
          const active = mark === current;
          return (
            <Pressable
              key={`${unit}${mark}`}
              disabled={disabled}
              onPress={() => {
                if (isHour) {
                  onHour(mark);
                  setUnit("minute");
                } else onMinute(mark);
              }}
              accessibilityRole="radio"
              accessibilityState={{ checked: active, disabled }} aria-checked={active}
              accessibilityLabel={`${labels[unit]}, ${mark}`}
              style={[
                styles.mark,
                {
                  left: DIAL / 2 - MARK / 2 + radius * Math.sin(angle),
                  top: DIAL / 2 - MARK / 2 - radius * Math.cos(angle),
                },
              ]}
            >
              <Text
                // The numbers sit in fixed places on the dial.
                allowFontScaling={false}
                style={[styles.markText, isHour && inner(mark) && styles.markTextInner, active && styles.markTextActive]}
              >
                {isHour && cycle === 12 ? mark : pad(mark)}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const createStyles = (c: ThemeColors) =>
  StyleSheet.create({
    wrap: { width: "100%", gap: sp(6) },
    label: { fontSize: ts(14), fontWeight: themeStyle.fontWeight.label, color: c.foreground },
    disabled: { opacity: 0.5 },
    active: { backgroundColor: c.primary },
    activeText: { color: c["primary-foreground"] },
    muted: { color: c["muted-foreground"] },
    timeOrder: { direction: "ltr" },
    // Field
    trigger: {
      flexDirection: "row",
      alignItems: "center",
      gap: sp(8),
      minHeight: themeStyle.control.height,
      borderRadius: themeStyle.radius.control,
      paddingHorizontal: sp(16),
    },
    triggerText: { flex: 1, fontSize: ts(16), color: c.foreground },
    // Wheel
    card: {
      ...surface(c),
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      height: ROW * VISIBLE,
      borderRadius: themeStyle.radius.card,
      paddingHorizontal: sp(12),
      overflow: "hidden",
    },
    highlight: {
      position: "absolute",
      left: sp(8),
      right: sp(8),
      top: ROW * Math.floor(VISIBLE / 2),
      height: ROW,
      borderRadius: themeStyle.radius.control,
      backgroundColor: alpha(c.primary, 0.1),
    },
    option: { height: ROW, alignItems: "center", justifyContent: "center" },
    optionText: { fontSize: ts(18), color: c["muted-foreground"], fontVariant: ["tabular-nums"] },
    optionActive: { color: c.foreground, fontWeight: themeStyle.fontWeight.title },
    colon: { fontSize: ts(18), color: c.foreground, fontWeight: themeStyle.fontWeight.title },
    // Slots
    slots: { gap: 8 },
    slotRow: { flexDirection: "row", gap: 8 },
    slotGap: { flex: 1 },
    slot: { flex: 1, minHeight: 44, alignItems: "center", justifyContent: "center", borderRadius: themeStyle.radius.control, ...surface(c) },
    slotText: { fontSize: ts(14), fontWeight: themeStyle.fontWeight.label, color: c.foreground, fontVariant: ["tabular-nums"] },
    // Stepper
    stepper: {
      ...surface(c),
      direction: "ltr",
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 12,
      padding: sp(16),
      borderRadius: themeStyle.radius.card,
    },
    stepColumn: { alignItems: "center", gap: 4 },
    stepButton: { width: 64, height: 44, alignItems: "center", justifyContent: "center", borderRadius: themeStyle.radius.control, backgroundColor: alpha(c.primary, 0.1) },
    big: { fontSize: ts(30), lineHeight: ts(36), fontWeight: themeStyle.fontWeight.heading, color: c.foreground, fontVariant: ["tabular-nums"] },
    bigColon: { fontSize: ts(30), lineHeight: ts(36), fontWeight: themeStyle.fontWeight.heading, color: c.foreground },
    periods: { gap: 4 },
    period: { height: 44, minWidth: 56, alignItems: "center", justifyContent: "center", paddingHorizontal: sp(8), borderRadius: themeStyle.radius.control, backgroundColor: alpha(c.primary, 0.1) },
    periodText: { fontSize: ts(14), fontWeight: themeStyle.fontWeight.title, color: c.foreground },
    // Clock
    clock: { ...surface(c), alignItems: "center", gap: 16, padding: sp(16), borderRadius: themeStyle.radius.card },
    clockHeader: { direction: "ltr", flexDirection: "row", alignItems: "center", gap: 8 },
    unit: { width: 80, height: 64, alignItems: "center", justifyContent: "center", borderRadius: themeStyle.radius.control, backgroundColor: alpha(c.primary, 0.1) },
    dial: { width: DIAL, height: DIAL, direction: "ltr", borderRadius: DIAL / 2, backgroundColor: alpha(c.primary, 0.1) },
    hand: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, alignItems: "center" },
    handLine: { width: 2, backgroundColor: c.primary },
    handEnd: { position: "absolute", width: MARK, height: MARK, borderRadius: MARK / 2, backgroundColor: c.primary },
    handPin: { position: "absolute", top: DIAL / 2 - 4, width: 8, height: 8, borderRadius: 4, backgroundColor: c.primary },
    mark: { position: "absolute", width: MARK, height: MARK, alignItems: "center", justifyContent: "center", borderRadius: MARK / 2 },
    markText: { fontSize: ts(16), color: c.foreground },
    markTextInner: { fontSize: ts(14) },
    markTextActive: { color: c["primary-foreground"], fontWeight: themeStyle.fontWeight.title },
  });
