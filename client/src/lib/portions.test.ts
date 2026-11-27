import { describe, expect, it } from "vitest";
import { EMPTY_MAKEUP, adultPortions, makeupTotal, suggestPortions } from "./portions";

const family = { adults: 2, teens: 0, kids: 2, toddlers: 0 };

describe("portions", () => {
  it("counts people and adult portions", () => {
    expect(makeupTotal(family)).toBe(4);
    expect(adultPortions(family)).toBeCloseTo(3.2);
  });
  it("rounds up to whole servings", () => {
    expect(suggestPortions(family, 4)?.servings).toBe(4);
    expect(suggestPortions({ ...EMPTY_MAKEUP, adults: 2 }, 2)?.servings).toBe(2);
  });
  it("does not round an exact number up", () => {
    expect(suggestPortions({ ...EMPTY_MAKEUP, adults: 4 }, 4)?.servings).toBe(4);
    expect(suggestPortions({ ...EMPTY_MAKEUP, adults: 4 }, 4, "some")?.servings).toBe(5);
  });
  it("adds for leftovers", () => {
    expect(suggestPortions({ ...EMPTY_MAKEUP, adults: 2 }, 2, "lunch")?.servings).toBe(3);
  });
  it("a lone toddler still gets at least one serving", () => {
    expect(suggestPortions({ ...EMPTY_MAKEUP, toddlers: 1 }, 1)?.servings).toBe(1);
  });
  it("falls back to the head count, and to nothing", () => {
    expect(suggestPortions(null, 3)?.servings).toBe(3);
    expect(suggestPortions(null, 3, "some")?.servings).toBe(4);
    expect(suggestPortions(null, null)).toBeNull();
    expect(suggestPortions(EMPTY_MAKEUP, null)).toBeNull();
  });
  it("explains itself", () => {
    expect(suggestPortions(family, 4, "some")?.explain).toMatch(/adult portions.*quarter more/);
  });
});
