import { expect, it } from "vitest";
import { sha256 } from "./index.js";

it("hashes text as UTF-8 SHA-256 hex", () => {
  expect(sha256("abc")).toBe("ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
});
