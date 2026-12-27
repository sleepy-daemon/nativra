/** Nativra — DatePicker (NativeWind). Install: npx nativra-cli add date-picker */
import React, { useState } from "react";
import { I18nManager, Modal, Text, View, type ViewProps } from "react-native";
import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react-native";
import { field, ts, useThemeColors } from "@/hooks/use-theme-colors";
import { useArrive, useTurn } from "@/hooks/use-elastic";
import { Enter, MotionView, Pop, Pressable } from "@/components/ui/Pressable";
import { Wheel, WheelColumn } from "@/components/ui/TimePicker";

export interface DatePickerProps extends ViewProps {
  label?: string;
  /**
   * field: a form field that opens a calendar below it (default). sheet: the calendar slides up from
   * the bottom. inline: the calendar is always visible. strip: one week in a row.
   * wheel: scrolling day, month and year columns, for a birthday or another distant date.
   */
  layout?: "field" | "sheet" | "inline" | "strip" | "wheel";
  /** Controlled value, "YYYY-MM-DD" ("" for none) */
  value?: string;
  /** Starting value when uncontrolled, "YYYY-MM-DD" */
  defaultValue?: string;
  placeholder?: string;
  onChange?: (dateIso: string) => void;
  /** Earliest selectable day, "YYYY-MM-DD" */
  minDate?: string;
  /** Latest selectable day, "YYYY-MM-DD" */
  maxDate?: string;
  /** BCP 47 locale for month and day names (default: the device's) */
  locale?: string;
  /** 0 = weeks start on Sunday, 1 = Monday */
  weekStartsOn?: 0 | 1;
  disabled?: boolean;
  className?: string;
}

// Dates are calendar days in local time: "2026-11-09" must never shift a day through UTC.
const pad = (n: number) => String(n).padStart(2, "0");
const toIso = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
function fromIso(iso: string | undefined): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso ?? "");
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return toIso(d) === iso ? d : null; // rejects 2026-02-30
}
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const daysIn = (year: number, month: number) => new Date(year, month + 1, 0).getDate();

export function DatePicker({
  label,
  layout = "field",
  value,
  defaultValue,
  placeholder = "Select date...",
  onChange,
  minDate,
  maxDate,
  locale,
  weekStartsOn = 0,
  disabled = false,
  className = "",
  style,
  ...rest
}: DatePickerProps) {
  const c = useThemeColors();
  const [open, setOpen] = useState(false);
  const turn = useTurn(open);
  const { mounted, panel, backdrop } = useArrive(open && layout === "sheet");
  const [internal, setInternal] = useState(defaultValue ?? "");
  const selectedIso = value !== undefined ? value : internal;
  const selected = fromIso(selectedIso);

  const today = new Date();
  const todayIso = toIso(today);
  const clamp = (iso: string) => (minDate && iso < minDate ? minDate : maxDate && iso > maxDate ? maxDate : iso);
  const start = selected ?? fromIso(clamp(todayIso)) ?? today;
  // A day in the month (or, for the strip, the week) on screen.
  const [shown, setShown] = useState(start);
  const [shownFor, setShownFor] = useState(selectedIso);
  if (shownFor !== selectedIso) {
    // A new value brings its month into view.
    setShownFor(selectedIso);
    setShown(start);
  }

  const inRange = (iso: string) => (!minDate || iso >= minDate) && (!maxDate || iso <= maxDate);
  // A malformed `locale` makes toLocaleDateString throw (RangeError): fall back to the device's.
  const format = (d: Date, options: Intl.DateTimeFormatOptions) => {
    try {
      return d.toLocaleDateString(locale, options);
    } catch {
      return d.toLocaleDateString(undefined, options);
    }
  };

  const select = (iso: string) => {
    if (disabled || !inRange(iso)) return;
    setInternal(iso);
    onChange?.(iso);
    setOpen(false);
  };
  const toggle = () => {
    // Opening shows the selected day's month, or this month.
    if (!open) setShown(start);
    setOpen(!open);
  };

  const flip = I18nManager.isRTL ? { transform: [{ scaleX: -1 }] } : undefined;
  /** The month between two arrows. An arrow that leads only to days out of range is off. */
  const header = (unit: string, previous: Date, next: Date, beforeIso: string, afterIso: string) => {
    const arrow = (name: string, target: Date, allowed: boolean, Icon: typeof ChevronLeft) => (
      <Pressable
        onPress={() => setShown(target)}
        disabled={disabled || !allowed}
        accessibilityRole="button"
        accessibilityLabel={`${name} ${unit}`}
        accessibilityState={{ disabled: disabled || !allowed }}
        className={`h-11 w-11 items-center justify-center rounded-full ${allowed ? "" : "opacity-30"}`}
      >
        <Icon size={20} color={c.foreground} style={flip} />
      </Pressable>
    );
    return (
      <View className="mb-1 flex-row items-center justify-between">
        {arrow("Previous", previous, !minDate || beforeIso >= minDate, ChevronLeft)}
        <Text accessibilityRole="header" className="type-base weight-title text-foreground">
          {format(shown, { month: "long", year: "numeric" })}
        </Text>
        {arrow("Next", next, !maxDate || afterIso <= maxDate, ChevronRight)}
      </View>
    );
  };
  const dayProps = (date: Date) => {
    const iso = toIso(date);
    const off = disabled || !inRange(iso);
    return {
      onPress: () => select(iso),
      disabled: off,
      accessibilityRole: "button" as const,
      accessibilityLabel: format(date, { dateStyle: "full" }),
      accessibilityState: { selected: iso === selectedIso, disabled: off },
      "aria-selected": iso === selectedIso,
    };
  };

  const renderCalendar = () => {
    const year = shown.getFullYear();
    const month = shown.getMonth();
    // Weeks of cells starting on the configured weekday; days outside the month stay empty.
    const firstWeekday = (new Date(year, month, 1).getDay() - weekStartsOn + 7) % 7;
    const count = daysIn(year, month);
    const weeks = Array.from({ length: Math.ceil((firstWeekday + count) / 7) }, (_, w) =>
      Array.from({ length: 7 }, (_, i) => {
        const day = w * 7 + i - firstWeekday + 1;
        return day >= 1 && day <= count ? new Date(year, month, day) : null;
      })
    );
    return (
      <View>
        {header("month", new Date(year, month - 1, 1), new Date(year, month + 1, 1), toIso(new Date(year, month, 0)), toIso(new Date(year, month + 1, 1)))}
        <View className="flex-row" importantForAccessibility="no-hide-descendants">
          {/* 2023-01-01 was a Sunday: weekday names in the requested locale. */}
          {Array.from({ length: 7 }, (_, i) => (
            <Text key={i} className="w-[14.2857%] text-center type-xs text-muted-foreground sp-py-1">
              {format(new Date(2023, 0, 1 + weekStartsOn + i), { weekday: "narrow" })}
            </Text>
          ))}
        </View>
        {weeks.map((week, w) => (
          // Another month: its weeks rise in one after another.
          <Enter key={`${year}-${month}-${w}`} order={w} from={8} className="flex-row">
            {week.map((date, i) => {
              if (!date) return <View key={i} className="aspect-square w-[14.2857%]" />;
              const iso = toIso(date);
              const isSelected = iso === selectedIso;
              return (
                <Pressable key={i} {...dayProps(date)} className="aspect-square w-[14.2857%] items-center justify-center">
                  <Pop
                    value={isSelected}
                    className={`h-[86%] w-[86%] items-center justify-center rounded-full ${isSelected ? "bg-primary" : ""} ${
                      iso === todayIso && !isSelected ? "border border-primary" : ""
                    }`}
                  >
                    <Text
                      className={`type-base ${
                        isSelected ? "weight-title text-primary-foreground" : inRange(iso) ? "text-foreground" : "text-muted-foreground opacity-50"
                      }`}
                    >
                      {date.getDate()}
                    </Text>
                  </Pop>
                </Pressable>
              );
            })}
          </Enter>
        ))}
      </View>
    );
  };

  const renderPicks = () => (
    <View className="mb-2.5 flex-row flex-wrap sp-gap-1.5">
      {[
        { name: "Today", date: today },
        { name: "Tomorrow", date: addDays(today, 1) },
        { name: "Next week", date: addDays(today, 7) },
        { name: "End of month", date: new Date(today.getFullYear(), today.getMonth() + 1, 0) },
      ].map(({ name, date }) => {
        const isSelected = toIso(date) === selectedIso;
        return (
          <Pressable
            key={name}
            {...dayProps(date)}
            hitSlop={4}
            accessibilityLabel={`${name}, ${format(date, { dateStyle: "full" })}`}
            className={`min-h-[36px] justify-center rounded-chip sp-px-3 ${isSelected ? "bg-primary" : "bg-muted"} ${
              inRange(toIso(date)) ? "" : "opacity-50"
            }`}
          >
            <Text className={`type-sm weight-label ${isSelected ? "text-primary-foreground" : "text-foreground"}`}>{name}</Text>
          </Pressable>
        );
      })}
    </View>
  );

  const renderStrip = () => {
    const first = addDays(shown, -((shown.getDay() - weekStartsOn + 7) % 7));
    return (
      <View>
        {header("week", addDays(shown, -7), addDays(shown, 7), toIso(addDays(first, -1)), toIso(addDays(first, 7)))}
        <Enter key={toIso(first)} from={8} className="flex-row gap-1">
          {Array.from({ length: 7 }, (_, i) => addDays(first, i)).map((date) => {
            const iso = toIso(date);
            const isSelected = iso === selectedIso;
            return (
              <Pressable
                key={iso}
                {...dayProps(date)}
                className={`h-[72px] flex-1 items-center justify-center gap-1 rounded-control ${isSelected ? "bg-primary" : ""} ${
                  inRange(iso) ? "" : "opacity-40"
                }`}
              >
                <Text numberOfLines={1} maxFontSizeMultiplier={1.2} className={`type-xs ${isSelected ? "text-primary-foreground" : "text-muted-foreground"}`}>
                  {format(date, { weekday: "short" })}
                </Text>
                <Pop value={isSelected}>
                <Text maxFontSizeMultiplier={1.2} className={`type-lg weight-title ${isSelected ? "text-primary-foreground" : "text-foreground"}`}>{date.getDate()}</Text>
                </Pop>
                <View className={`h-1 w-1 rounded-full ${iso !== todayIso ? "" : isSelected ? "bg-primary-foreground" : "bg-primary"}`} />
              </Pressable>
            );
          })}
        </Enter>
      </View>
    );
  };

  const renderWheel = () => {
    const year = start.getFullYear();
    const month = start.getMonth();
    const min = fromIso(minDate) ?? new Date(today.getFullYear() - 100, 0, 1);
    const max = fromIso(maxDate) ?? new Date(today.getFullYear() + 10, 11, 31);
    const range = (from: number, to: number, name: (n: number) => string) =>
      Array.from({ length: Math.max(0, to - from) + 1 }, (_, i) => ({ value: from + i, label: name(from + i) }));
    // Another month or year keeps the day where it can: 31 January becomes 28 February.
    const pick = (y: number, m: number, d: number) => select(clamp(toIso(new Date(y, m, Math.min(d, daysIn(y, m))))));
    const atMin = year === min.getFullYear();
    const atMax = year === max.getFullYear();
    // Only choices within the range are listed.
    const days = range(atMin && month === min.getMonth() ? min.getDate() : 1, atMax && month === max.getMonth() ? max.getDate() : daysIn(year, month), String);
    const months = range(atMin ? min.getMonth() : 0, atMax ? max.getMonth() : 11, (m) => format(new Date(2023, m, 1), { month: "short" }));
    const years = range(Math.min(min.getFullYear(), year), Math.max(max.getFullYear(), year), String);
    const columns = {
      day: <WheelColumn key="day" label="Day" width={56} options={days} selected={start.getDate()} onSelect={(d) => pick(year, month, d)} disabled={disabled} />,
      month: <WheelColumn key="month" label="Month" width={88} options={months} selected={month} onSelect={(m) => pick(year, m, start.getDate())} disabled={disabled} />,
      year: <WheelColumn key="year" label="Year" width={80} options={years} selected={year} onSelect={(y) => pick(y, month, start.getDate())} disabled={disabled} />,
    };
    // The locale's order, read from how it writes 22 November 2033.
    const sample = format(new Date(2033, 10, 22), { day: "numeric", month: "numeric", year: "numeric" });
    const at = { day: sample.indexOf("22"), month: sample.indexOf("11"), year: sample.indexOf("33") };
    const order = (["day", "month", "year"] as const).slice();
    // Digits of another script aren't found; the order then stays day, month, year.
    if (at.day >= 0 && at.month >= 0 && at.year >= 0) order.sort((a, b) => at[a] - at[b]);
    return <Wheel>{order.map((column) => columns[column])}</Wheel>;
  };

  return (
    <View {...rest} style={style} className={`w-full ${disabled ? "opacity-50" : ""} ${className}`}>
      {label ? <Text className="mb-1.5 type-sm weight-label text-foreground">{label}</Text> : null}

      {layout === "field" || layout === "sheet" ? (
        <Pressable
          onPress={toggle}
          disabled={disabled}
          accessibilityRole="button"
          accessibilityLabel={`${label ?? "Date"}: ${selected ? format(selected, { dateStyle: "full" }) : "none selected"}`}
          accessibilityState={{ expanded: open, disabled }}
          style={open ? field(c, true) : undefined}
          className="field min-h-control flex-row items-center sp-gap-2 rounded-control sp-px-4"
        >
          <CalendarDays size={ts(18)} color={c["muted-foreground"]} />
          <Text numberOfLines={1} className={`flex-1 type-base ${selected ? "text-foreground" : "text-muted-foreground"}`}>
            {selected ? format(selected, { month: "short", day: "numeric", year: "numeric" }) : placeholder}
          </Text>
          <MotionView style={turn}>
            <ChevronDown size={18} color={c["muted-foreground"]} />
          </MotionView>
        </Pressable>
      ) : null}

      {layout === "field" && open ? (
        <Enter from={-10} className="surface mt-2 rounded-surface sp-p-3">
          {renderPicks()}
          {renderCalendar()}
        </Enter>
      ) : null}

      {layout === "sheet" ? (
        <Modal visible={mounted} transparent animationType="none" onRequestClose={() => setOpen(false)}>
          <View className="flex-1 justify-end" pointerEvents={open ? "auto" : "none"} accessibilityViewIsModal>
            <MotionView className="absolute inset-0 bg-scrim" style={backdrop} />
            <Pressable feedback="none" accessibilityRole="button" accessibilityLabel="Close" onPress={() => setOpen(false)} className="absolute inset-0" />
            {/* Reaches 40dp below the screen, so the spring never shows a gap under it. */}
            <MotionView className="-mb-10 rounded-t-surface bg-background sp-px-5 sp-pt-5 pb-[72px]" style={panel}>
              {label ? <Text accessibilityRole="header" className="mb-3 type-lg weight-title text-foreground">{label}</Text> : null}
              {renderPicks()}
              {renderCalendar()}
            </MotionView>
          </View>
        </Modal>
      ) : null}

      {layout === "inline" ? <View className="surface rounded-card sp-p-3">{renderCalendar()}</View> : null}
      {layout === "strip" ? <View className="surface rounded-card sp-p-2">{renderStrip()}</View> : null}
      {layout === "wheel" ? renderWheel() : null}
    </View>
  );
}
