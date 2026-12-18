import { describe, expect, it } from "vitest";
import { fixes } from "@/lib/fixes";
import { otherDevices, sameApp, sameCategory } from "@/lib/fix-content";

describe("related fixes", () => {
  it("never links a fix to itself or to its own app twice, and links every fix from others", () => {
    const inbound = new Map<string, number>();
    for (const f of fixes) {
      const sc = sameCategory(f);
      expect(sc.some((x) => x.slug === f.slug)).toBe(false);
      expect(sc.some((x) => x.app === f.app)).toBe(false);
      for (const x of [...sc, ...sameApp(f), ...otherDevices(f)]) inbound.set(x.slug, (inbound.get(x.slug) ?? 0) + 1);
    }
    const weakest = fixes.filter((f) => (inbound.get(f.slug) ?? 0) < 3).map((f) => f.slug);
    expect(weakest).toEqual([]);
  });
});
