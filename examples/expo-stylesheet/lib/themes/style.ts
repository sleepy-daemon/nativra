/**
 * Nativra style — Nativra. Edit freely; you own this file.
 * Generated from @nativra/theme-engine by scripts/generate-themes.mjs — do not edit in the registry.
 *
 * The UI's character, independent of its colors: radii by role, shadows, type scale, density and
 * the spring behind every movement. Every component reads it through use-theme-colors.
 */
export const themeStyle = {
  id: "soft",
  name: "Nativra",
  radius: {
    button: 9999,
    control: 24,
    card: 24,
    surface: 32,
    chip: 9999,
    small: 8,
  },
  borderWidth: 1,
  shadow: {
    raised: {
      offsetY: 8,
      radius: 24,
      opacity: 0.1,
      elevation: 6,
    },
    overlay: {
      offsetY: 16,
      radius: 40,
      opacity: 0.18,
      elevation: 12,
    },
  },
  spring: {
    stiffness: 400,
    damping: 21,
    squash: 5,
    stretch: 0.28,
  },
  scrimOpacity: 0.5,
  fontWeight: {
    heading: "700",
    title: "600",
    label: "600",
  },
  headingLetterSpacing: -0.4,
  typeScale: 1,
  density: 1,
  control: {
    height: 46,
    paddingX: 20,
  },
} as const;
