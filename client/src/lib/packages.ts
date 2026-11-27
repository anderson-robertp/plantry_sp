import { baseAmount, type Densities } from "./convert";
import { pluralize } from "./format";
import type { PackageDef, Unit } from "./types";

type Pkg = Pick<PackageDef, "label" | "size" | "unit">;

/** How many of the ingredient's packages an amount is, or null if it can't be worked out. */
export function packagesIn(quantity: number, unit: Unit, ing: (Densities & { package?: Pkg | null | undefined }) | undefined): number | null {
  const pkg = ing?.package;
  if (!pkg || !(pkg.size > 0)) return null;
  const one = baseAmount(pkg.size, pkg.unit, ing);
  const have = baseAmount(quantity, unit, ing);
  if (one === null || have === null || one <= 0) return null;
  return have / one;
}

/** "3 cans" typed in becomes the amount to store: 3 × the package size, in the package's own unit. */
export function packageAmount(count: number, pkg: Pkg): { quantity: number; unit: Unit } {
  return { quantity: Math.round(count * pkg.size * 1e6) / 1e6, unit: pkg.unit };
}

const num = (n: number): string => (Number.isInteger(n) ? String(n) : String(Math.round(n * 100) / 100));

/**
 * What is on the shelf, said the way you would say it:
 *   2        -> "2 cans"
 *   0.4      -> "1 can, about 40% left"
 *   2.6      -> "3 cans, one about 60% left"
 * The leftover part is taken to be one opened package, rounded to the nearest 10%.
 */
export function describePackages(count: number, label: string): string {
  if (count < 0.05) return "Almost none left";
  const whole = Math.floor(count);
  const pct = Math.round((count - whole) * 10) * 10;
  if (pct === 0 || pct === 100) {
    const n = pct === 100 ? whole + 1 : whole;
    return `${num(n)} ${pluralize(label, n)}`;
  }
  const total = whole + 1;
  const head = `${num(total)} ${pluralize(label, total)}`;
  return total === 1 ? `${head}, about ${pct}% left` : `${head}, one about ${pct}% left`;
}
