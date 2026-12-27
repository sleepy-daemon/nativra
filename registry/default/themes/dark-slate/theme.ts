/**
 * Nativra theme — Dark Slate. Edit freely; you own this file.
 * Generated from @nativra/theme-engine by scripts/generate-themes.mjs — do not edit in the registry.
 */
export const darkSlate = {
  success: "#166534",
  "success-foreground": "#ffffff",
  warning: "#92400e",
  "warning-foreground": "#ffffff",
  info: "#075985",
  "info-foreground": "#ffffff",
  background: "#f8fafc",
  foreground: "#0f172a",
  card: "#ffffff",
  "card-foreground": "#0f172a",
  popover: "#ffffff",
  "popover-foreground": "#0f172a",
  primary: "#0369a1",
  "primary-foreground": "#ffffff",
  secondary: "#f1f5f9",
  "secondary-foreground": "#0f172a",
  muted: "#e2e8f0",
  "muted-foreground": "#475569",
  accent: "#e2e8f0",
  "accent-foreground": "#0f172a",
  destructive: "#c81e1e",
  "destructive-foreground": "#ffffff",
  border: "#cbd5e1",
  input: "#cbd5e1",
  ring: "#0284c7",
} as const;

export const darkSlateDark = {
  success: "#4ade80",
  "success-foreground": "#052e16",
  warning: "#fbbf24",
  "warning-foreground": "#451a03",
  info: "#38bdf8",
  "info-foreground": "#082f49",
  background: "#0f172a",
  foreground: "#f8fafc",
  card: "#1e293b",
  "card-foreground": "#f8fafc",
  popover: "#1e293b",
  "popover-foreground": "#f8fafc",
  primary: "#38bdf8",
  "primary-foreground": "#0f172a",
  secondary: "#334155",
  "secondary-foreground": "#f8fafc",
  muted: "#334155",
  "muted-foreground": "#cbd5e1",
  accent: "#0369a1",
  "accent-foreground": "#ffffff",
  destructive: "#f87171",
  "destructive-foreground": "#450a0a",
  border: "#334155",
  input: "#334155",
  ring: "#38bdf8",
} as const;

export type DarkSlateTheme = typeof darkSlate;

/**
 * The active palette pair. Components read this through the use-theme-colors hook, so
 * installing a different theme over this file restyles every component. Shape, type and
 * movement live separately in style.ts.
 */
export const themeColors = { light: darkSlate, dark: darkSlateDark } as const;
