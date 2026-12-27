import { useColorScheme, type ViewStyle } from "react-native";
import * as installedTheme from "@/lib/themes/theme";
import * as installedStyle from "@/lib/themes/style";

const { themeColors } = installedTheme;

/** Semantic color tokens of the installed theme (background, primary, muted, border, …). */
export type ThemeColors = { readonly [K in keyof typeof themeColors.light]: string };

/**
 * The installed theme's colors for the current color scheme.
 *
 * Nativra's StyleSheet components read every color through this hook, so replacing
 * lib/themes/theme.ts (npx nativra-cli theme add <id> --overwrite) restyles all of them.
 */
export function useThemeColors(): ThemeColors {
  return useColorScheme() === "dark" ? themeColors.dark : themeColors.light;
}

/** A theme color at reduced opacity, for tints: alpha(c.primary, 0.12) -> "rgba(…, 0.12)". */
export function alpha(hex: string, opacity: number): string {
  const m = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!m) return hex;
  const n = parseInt(m[1]!, 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${opacity})`;
}

// ---------------------------------------------------------------------------
// Style tokens: the UI's character (lib/themes/style.ts), independent of its colors
// ---------------------------------------------------------------------------

interface ShadowToken {
  readonly offsetY: number;
  readonly radius: number;
  readonly opacity: number;
  readonly elevation: number;
}

export interface ThemeStyle {
  readonly id: string;
  readonly name: string;
  readonly radius: {
    readonly button: number;
    readonly control: number;
    readonly card: number;
    readonly surface: number;
    readonly chip: number;
    readonly small: number;
  };
  readonly borderWidth: number;
  readonly shadow: { readonly raised: ShadowToken; readonly overlay: ShadowToken };
  /** The one spring behind presses, travelling parts and overlays (use-elastic) */
  readonly spring: { readonly stiffness: number; readonly damping: number; readonly squash: number; readonly stretch: number };
  readonly scrimOpacity: number;
  readonly fontWeight: {
    readonly heading: "400" | "500" | "600" | "700" | "800";
    readonly title: "500" | "600" | "700";
    readonly label: "500" | "600";
  };
  readonly headingLetterSpacing: number;
  /** Multiplies every font size (1 = body 16) */
  readonly typeScale: number;
  /** Multiplies padding and gaps */
  readonly density: number;
  /** Buttons and inputs at their default size */
  readonly control: { readonly height: number; readonly paddingX: number };
}

/** Nativra's style, used for any token a style file (or a pre-0.3 theme file) doesn't define. */
const FALLBACK_STYLE: ThemeStyle = {
  id: "soft",
  name: "Nativra",
  radius: { button: 9999, control: 24, card: 24, surface: 32, chip: 9999, small: 8 },
  borderWidth: 1,
  shadow: {
    raised: { offsetY: 8, radius: 24, opacity: 0.1, elevation: 6 },
    overlay: { offsetY: 16, radius: 40, opacity: 0.18, elevation: 12 },
  },
  spring: { stiffness: 400, damping: 21, squash: 5, stretch: 0.28 },
  scrimOpacity: 0.5,
  fontWeight: { heading: "700", title: "600", label: "600" },
  headingLetterSpacing: -0.4,
  typeScale: 1,
  density: 1,
  control: { height: 46, paddingX: 20 },
};

/**
 * The style in lib/themes/style.ts. Every component reads radii, shadows, type, density and
 * movement from here, so editing that file changes the whole UI's character.
 */
export const themeStyle: ThemeStyle = {
  ...FALLBACK_STYLE,
  // Theme files from before styles were separate carried the style tokens themselves.
  ...(installedTheme as unknown as { themeStyle?: Partial<ThemeStyle> }).themeStyle,
  ...(installedStyle as unknown as { themeStyle?: Partial<ThemeStyle> }).themeStyle,
};

/** A font size from the base design (body 16) in the installed style's type scale. */
export function ts(px: number): number {
  return Math.round(px * themeStyle.typeScale);
}

/** A padding or gap from the base design at the installed style's density. */
export function sp(px: number): number {
  return Math.round(px * themeStyle.density);
}

/** "card" is from before 0.5, when resting cards had a shadow. */
export type ShadowLevel = keyof ThemeStyle["shadow"] | "card";

/**
 * A drop shadow for things that float: menus and toasts ("raised"), dialogs and sheets
 * ("overlay"). iOS shadow props plus Android elevation. Resting surfaces ("card") have none.
 */
export function elevation(level: ShadowLevel): ViewStyle {
  if (level === "card") return {};
  const s = themeStyle.shadow[level];
  return {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: s.offsetY },
    shadowOpacity: s.opacity,
    // The token is a CSS-style blur; React Native's shadowRadius is roughly half of that.
    shadowRadius: s.radius / 2,
    elevation: s.elevation,
  };
}

/** A card or grouped-list background: tinted with the primary color, no outline or shadow. */
export function surface(c: ThemeColors): ViewStyle {
  return { backgroundColor: alpha(c.primary, 0.07) };
}

/** A text input's container: a neutral fill, with a ring while focused. */
export function field(c: ThemeColors, focused = false): ViewStyle {
  return {
    backgroundColor: alpha(c.foreground, 0.06),
    // The edge is always there, so the ring doesn't move the text.
    borderWidth: 1.5,
    borderColor: focused ? c.ring : "transparent",
  };
}

/** The backdrop behind dialogs and sheets: black in both schemes, at the style's opacity. */
export function scrim(): string {
  return `rgba(0, 0, 0, ${themeStyle.scrimOpacity})`;
}

/** Press feedback from before 0.5. Use Nativra's Pressable instead, which moves by itself. */
export function pressedStyle(pressed: boolean): ViewStyle | undefined {
  return pressed ? { opacity: 0.7 } : undefined;
}
