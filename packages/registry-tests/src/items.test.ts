import { describe, expect, it } from "vitest";
import * as nativewindBoundary from "../../../registry/default/components/error-boundary/nativewind/ErrorBoundary";
import * as stylesheetBoundary from "../../../registry/default/components/error-boundary/stylesheet/ErrorBoundary";
import * as nativewindPhone from "../../../registry/default/components/phone-input/nativewind/PhoneInput";
import * as stylesheetPhone from "../../../registry/default/components/phone-input/stylesheet/PhoneInput";

describe.each([
  ["nativewind", nativewindPhone],
  ["stylesheet", stylesheetPhone],
])("toE164 (%s)", (_target, { toE164 }) => {
  it("drops the trunk zero", () => {
    expect(toE164("ID", "0812 3456 7890")).toBe("+6281234567890");
    expect(toE164("GB", "07123 456789")).toBe("+447123456789");
  });

  it("keeps the zero where it is part of the number", () => {
    expect(toE164("IT", "06 12345678")).toBe("+390612345678");
    expect(toE164("CI", "07 12 34 56 78")).toBe("+2250712345678");
    expect(toE164("it", "312 345 6789")).toBe("+393123456789");
  });

  it("is empty without a number or a known country", () => {
    expect(toE164("IT", "")).toBe("");
    expect(toE164("ID", "0")).toBe("");
    expect(toE164("ZZ", "123")).toBe("");
  });
});

describe.each([
  ["nativewind", nativewindBoundary],
  ["stylesheet", stylesheetBoundary],
])("ErrorBoundary (%s)", (_target, { ErrorBoundary }) => {
  it("renders nothing, not the error screen, without children", () => {
    expect(new ErrorBoundary({ children: false }).render()).toBe(false);
    expect(new ErrorBoundary({}).render()).toBeNull();
  });

  it("renders the error screen after a crash", () => {
    const boundary = new ErrorBoundary({ children: "ok" });
    boundary.state = ErrorBoundary.getDerivedStateFromError(new Error("boom"));
    expect(JSON.stringify(boundary.render())).toContain("boom");
  });
});
