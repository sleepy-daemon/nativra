/**
 * Nativra theme — Slate. Edit freely; you own this file.
 * Generated from @nativra/theme-engine by scripts/generate-themes.mjs — do not edit in the registry.
 */
export const slate = {
  success: "#166534",
  "success-foreground": "#ffffff",
  warning: "#92400e",
  "warning-foreground": "#ffffff",
  info: "#075985",
  "info-foreground": "#ffffff",
  background: "#ffffff",
  foreground: "#0f172a",
  card: "#ffffff",
  "card-foreground": "#0f172a",
  popover: "#ffffff",
  "popover-foreground": "#0f172a",
  primary: "#0f172a",
  "primary-foreground": "#f8fafc",
  secondary: "#f1f5f9",
  "secondary-foreground": "#0f172a",
  muted: "#e2e8f0",
  "muted-foreground": "#475569",
  accent: "#f1f5f9",
  "accent-foreground": "#0f172a",
  destructive: "#c81e1e",
  "destructive-foreground": "#f8fafc",
  border: "#e2e8f0",
  input: "#e2e8f0",
  ring: "#0f172a",
} as const;

export const slateDark = {
  success: "#4ade80",
  "success-foreground": "#052e16",
  warning: "#fbbf24",
  "warning-foreground": "#451a03",
  info: "#38bdf8",
  "info-foreground": "#082f49",
  background: "#020617",
  foreground: "#f8fafc",
  card: "#020617",
  "card-foreground": "#f8fafc",
  popover: "#020617",
  "popover-foreground": "#f8fafc",
  primary: "#f8fafc",
  "primary-foreground": "#0f172a",
  secondary: "#1e293b",
  "secondary-foreground": "#f8fafc",
  muted: "#1e293b",
  "muted-foreground": "#94a3b8",
  accent: "#1e293b",
  "accent-foreground": "#f8fafc",
  destructive: "#f87171",
  "destructive-foreground": "#450a0a",
  border: "#1e293b",
  input: "#1e293b",
  ring: "#cbd5e1",
} as const;

export type SlateTheme = typeof slate;

/**
 * The active palette pair. Components read this through the use-theme-colors hook, so
 * installing a different theme over this file restyles every component. Shape, type and
 * movement live separately in style.ts.
 */
export const themeColors = { light: slate, dark: slateDark } as const;
