import { createHash } from "node:crypto";

/** Compute a SHA-256 hash of arbitrary content */
export function sha256(content: string): string {
  return createHash("sha256").update(content, "utf8").digest("hex");
}
