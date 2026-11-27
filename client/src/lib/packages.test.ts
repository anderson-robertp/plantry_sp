import { describe, expect, it } from "vitest";
import { baseAmount } from "./convert";
import { describePackages, packageAmount, packagesIn } from "./packages";

const can = { baseUnitType: "mass" as const, package: { label: "can", size: 14.5, unit: "oz" as const } };
const flour = { baseUnitType: "mass" as const, gramsPerMl: 0.5, package: { label: "bag", size: 5, unit: "lb" as const } };

describe("baseAmount", () => {
  it("goes between weight and volume with a density, and refuses without one", () => {
    expect(baseAmount(1, "cup", { baseUnitType: "mass", gramsPerMl: 0.5 })).toBeCloseTo(118.29, 1);
    expect(baseAmount(1, "cup", { baseUnitType: "mass" })).toBeNull();
    expect(baseAmount(2, "piece", { baseUnitType: "mass" })).toBeNull();
    expect(baseAmount(3, "piece", { baseUnitType: "count" })).toBe(3);
  });
});

describe("packagesIn", () => {
  it("counts whole and partial packages", () => {
    expect(packagesIn(29, "oz", can)).toBeCloseTo(2);
    expect(packagesIn(7.25, "oz", can)).toBeCloseTo(0.5);
    expect(packagesIn(1, "lb", flour)).toBeCloseTo(0.2);
  });
  it("works across weight and volume when the density is known", () => {
    // a 5 lb bag is about 4536 ml of this flour: 4 cups is ~946 ml
    expect(packagesIn(4, "cup", flour)).toBeCloseTo(0.209, 2);
  });
  it("is null with no package size, or when units can't be compared", () => {
    expect(packagesIn(1, "lb", { baseUnitType: "mass" })).toBeNull();
    expect(packagesIn(1, "cup", can)).toBeNull();
  });
});

describe("packageAmount", () => {
  it("multiplies by the package size", () => {
    expect(packageAmount(3, can.package)).toEqual({ quantity: 43.5, unit: "oz" });
    expect(packageAmount(0.5, can.package)).toEqual({ quantity: 7.25, unit: "oz" });
  });
});

describe("describePackages", () => {
  it("says whole packages plainly", () => {
    expect(describePackages(1, "can")).toBe("1 can");
    expect(describePackages(2, "can")).toBe("2 cans");
    expect(describePackages(2.02, "can")).toBe("2 cans");
    expect(describePackages(1.97, "can")).toBe("2 cans");
  });
  it("describes an opened package", () => {
    expect(describePackages(0.4, "bag")).toBe("1 bag, about 40% left");
    expect(describePackages(0.9, "bag")).toBe("1 bag, about 90% left");
    expect(describePackages(2.6, "can")).toBe("3 cans, one about 60% left");
    expect(describePackages(1.5, "box")).toBe("2 boxes, one about 50% left");
  });
  it("handles nearly empty", () => {
    expect(describePackages(0.02, "bag")).toBe("Almost none left");
  });
});
