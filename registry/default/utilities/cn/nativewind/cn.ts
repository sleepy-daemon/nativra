import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

type Tailwind3Group = "bg-opacity" | "text-opacity" | "border-opacity" | "ring-opacity";

const anyValue = () => true;

// NativeWind v4 uses Tailwind 3, and tailwind-merge 3 no longer knows its opacity and gradient
// classes: it takes them for colors, and "bg-primary bg-opacity-50" would lose the color.
const twMerge = extendTailwindMerge<Tailwind3Group>({
  extend: {
    classGroups: {
      "bg-opacity": [{ "bg-opacity": [anyValue] }],
      "text-opacity": [{ "text-opacity": [anyValue] }],
      "border-opacity": [{ "border-opacity": [anyValue] }],
      "ring-opacity": [{ "ring-opacity": [anyValue] }],
      "bg-image": [{ "bg-gradient-to": ["t", "tr", "r", "br", "b", "bl", "l", "tl"] }],
    },
  },
});

/**
 * Conditionally combine Tailwind CSS class names and resolve conflicting utilities.
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

