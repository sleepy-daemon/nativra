import { describe, expect, it } from "vitest";
import { cn } from "../../../registry/default/utilities/cn/nativewind/cn";

describe("cn", () => {
  it("lets the last conflicting class win", () => {
    expect(cn("p-4 bg-primary", "bg-muted")).toBe("p-4 bg-muted");
    expect(cn("bg-opacity-50", "bg-opacity-75")).toBe("bg-opacity-75");
  });

  // tailwind-merge 3 is made for Tailwind 4; NativeWind v4 uses Tailwind 3.
  it("keeps the color next to Tailwind 3's opacity and gradient classes", () => {
    for (const classes of ["bg-primary bg-opacity-50", "text-primary text-opacity-50", "border-input border-opacity-50", "bg-primary bg-gradient-to-r"]) {
      expect(cn(classes)).toBe(classes);
    }
  });
});
