/**
 * Nativra theme — Rose. Edit freely; you own this file.
 * Generated from @nativra/theme-engine by scripts/generate-themes.mjs — do not edit in the registry.
 */
export const rose = {
  success: "#166534",
  "success-foreground": "#ffffff",
  warning: "#92400e",
  "warning-foreground": "#ffffff",
  info: "#075985",
  "info-foreground": "#ffffff",
  background: "#ffffff",
  foreground: "#4c0519",
  card: "#ffffff",
  "card-foreground": "#4c0519",
  popover: "#ffffff",
  "popover-foreground": "#4c0519",
  primary: "#c81640",
  "primary-foreground": "#ffffff",
  secondary: "#fff1f2",
  "secondary-foreground": "#9f1239",
  muted: "#ffe4e6",
  "muted-foreground": "#be123c",
  accent: "#ffe4e6",
  "accent-foreground": "#9f1239",
  destructive: "#c81e1e",
  "destructive-foreground": "#ffffff",
  border: "#fecdd3",
  input: "#fecdd3",
  ring: "#e11d48",
} as const;

export const roseDark = {
  success: "#4ade80",
  "success-foreground": "#052e16",
  warning: "#fbbf24",
  "warning-foreground": "#451a03",
  info: "#38bdf8",
  "info-foreground": "#082f49",
  background: "#2a040e",
  foreground: "#fff1f2",
  card: "#4c0519",
  "card-foreground": "#fff1f2",
  popover: "#4c0519",
  "popover-foreground": "#fff1f2",
  primary: "#fb7185",
  "primary-foreground": "#4c0519",
  secondary: "#881337",
  "secondary-foreground": "#fff1f2",
  muted: "#881337",
  "muted-foreground": "#fda4af",
  accent: "#9f1239",
  "accent-foreground": "#fff1f2",
  destructive: "#f87171",
  "destructive-foreground": "#450a0a",
  border: "#9f1239",
  input: "#9f1239",
  ring: "#f43f5e",
} as const;

export type RoseTheme = typeof rose;

/**
 * The active palette pair. Components read this through the use-theme-colors hook, so
 * installing a different theme over this file restyles every component. Shape, type and
 * movement live separately in style.ts.
 */
export const themeColors = { light: rose, dark: roseDark } as const;
