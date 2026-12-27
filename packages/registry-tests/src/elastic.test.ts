import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { rollDigits, SPRING, springTo, squashScale } from "../../../registry/default/hooks/use-elastic/use-elastic";
import { springCalls } from "./react-native.stub";

const registry = fileURLToPath(new URL("../../../registry/default", import.meta.url));

describe("elastic movement", () => {
  // vitest.config.ts installs the old "crisp" style file, which has no spring tokens.
  it("uses Nativra's spring when the project's style file has none", () => {
    expect(SPRING).toEqual({ stiffness: 400, damping: 21, squash: 5, stretch: 0.28 });
  });

  it("squashes a button by 5 dp whatever its width", () => {
    const { x, y } = squashScale(200, 46, "squash");
    expect(200 * x).toBeCloseTo(205);
    expect(46 * y).toBeCloseTo(41);
  });

  it("limits the squash on tiny controls", () => {
    const { x, y } = squashScale(20, 20, "squash");
    expect(x).toBeCloseTo(1.12);
    expect(y).toBeCloseTo(0.76);
  });

  it("sinks large areas evenly and slightly", () => {
    const row = squashScale(350, 64, "sink");
    expect(row.x).toBe(row.y);
    expect(row.x).toBeCloseTo(0.98);
    expect(squashScale(80, 80, "sink").x).toBeCloseTo(0.96);
  });

  it("stays still with no feedback or before layout", () => {
    expect(squashScale(200, 46, "none")).toEqual({ x: 1, y: 1 });
    expect(squashScale(0, 0, "squash")).toEqual({ x: 1, y: 1 });
  });

  it("jumps instead of springing when motion is reduced", () => {
    const set: number[] = [];
    const value = { stopAnimation: () => undefined, setValue: (v: number) => set.push(v) };
    springTo(value as never, 3, true);
    expect(set).toEqual([3]);
    expect(springCalls).toHaveLength(0);
    springTo(value as never, 4, false);
    expect(springCalls[0]).toMatchObject({ toValue: 4, stiffness: 400, damping: 21 });
  });
});

describe("counting digits", () => {
  it("rolls the digits and keeps the currency, grouping and decimals", () => {
    expect(rollDigits("$48,290", 512)).toBe("$00,512");
    expect(rollDigits("1.234,50 €", 99.6)).toBe("0.001,00 €");
    expect(rollDigits("+24.8%", 248)).toBe("+24.8%");
  });

  it("leaves text without digits alone", () => {
    expect(rollDigits("••••", 7)).toBe("••••");
  });
});

describe("everything moves", () => {
  // Plain structure and text, and the platform's own spinner.
  const STILL = new Set(["label", "safe-area", "section-list", "separator", "spinner", "stack", "text"]);
  const MOVES = /<(Enter|Pop|Count|MotionView|Animated\.View|Pressable|BottomSheet|TransactionRow)\b|\buse(Enter|Pop|Travel|Turn|Arrive|Shake|Pulse|Loop)\(/;
  const ENTERS = /<(Enter|Card|TransactionRow|BottomSheet)\b|\buseEnter\(/;

  for (const kind of ["components", "blocks", "templates"]) {
    for (const id of readdirSync(join(registry, kind))) {
      if (id === "pressable" || STILL.has(id)) continue;
      it(`${id} ${kind === "components" ? "moves" : "enters"}, in both versions`, () => {
        for (const target of ["nativewind", "stylesheet"]) {
          const src = readdirSync(join(registry, kind, id, target))
            .map((file) => readFileSync(join(registry, kind, id, target, file), "utf8"))
            .join("\n");
          expect(src, target).toMatch(kind === "components" ? MOVES : ENTERS);
        }
      });
    }
  }
});

describe("one press feel for the whole library", () => {
  const OWN = /import\s*\{([^}]*)\}\s*from\s*["']react-native["']/g;
  const RAW = /^(Pressable|Switch|Button|Touchable\w+)\b/;

  for (const kind of ["components", "blocks", "templates"]) {
    for (const id of readdirSync(join(registry, kind))) {
      if (id === "pressable") continue;
      it(`${id} presses through Nativra's Pressable`, () => {
        for (const target of ["nativewind", "stylesheet"]) {
          for (const file of readdirSync(join(registry, kind, id, target))) {
            const src = readFileSync(join(registry, kind, id, target, file), "utf8");
            const raw = [...src.matchAll(OWN)].flatMap((m) => m[1]!.split(",").map((n) => n.trim())).filter((n) => RAW.test(n));
            expect(raw, `${target}/${file} imports these from react-native`).toEqual([]);
            expect(src, `${target}/${file} has its own press effect`).not.toMatch(/active:(opacity|scale)-|pressedStyle\(/);
          }
        }
      });
    }
  }
});
