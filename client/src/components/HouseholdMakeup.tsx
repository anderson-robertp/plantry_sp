import { useState } from "react";
import { MAX_HOUSEHOLD_SIZE } from "../lib/household";
import { EMPTY_MAKEUP, GROUPS, LEFTOVER_OPTIONS, makeupTotal, type GroupKey, type Leftovers, type Makeup } from "../lib/portions";
import { Button } from "./ui";

/**
 * "Who's eating?": a counter for each age group, plus how much extra to cook. Only rough groups are
 * stored: no names, ages or weights. Saves each change as you go.
 */
export function HouseholdMakeup({
  makeup,
  householdSize,
  leftovers,
  onSaveMakeup,
  onSaveLeftovers,
}: {
  makeup: Makeup | null;
  /** used to start from "N adults" when only a total was set before */
  householdSize: number | null;
  leftovers: Leftovers;
  onSaveMakeup: (m: Makeup) => Promise<void>;
  onSaveLeftovers: (l: Leftovers) => Promise<void>;
}) {
  const [busy, setBusy] = useState(false);
  const current: Makeup = makeup ?? (householdSize ? { ...EMPTY_MAKEUP, adults: householdSize } : EMPTY_MAKEUP);
  const total = makeupTotal(current);

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    try {
      await fn();
    } finally {
      setBusy(false);
    }
  };
  const change = (key: GroupKey, by: number) => {
    const next = { ...current, [key]: Math.max(0, current[key] + by) };
    const t = makeupTotal(next);
    if (t < 1 || t > MAX_HOUSEHOLD_SIZE) return;
    void run(() => onSaveMakeup(next));
  };

  return (
    <div className="grid gap-5">
      <ul className="grid gap-2">
        {GROUPS.map((g) => (
          <li key={g.key} className="flex items-center justify-between gap-3">
            <span className="min-w-0">
              <span className="block text-sm font-medium text-ink">{g.label}</span>
              <span className="block text-xs text-muted">{g.hint}</span>
            </span>
            <span role="group" aria-label={g.label} className="flex items-center gap-2">
              <Button variant="secondary" aria-label={`One fewer in ${g.label}`} disabled={busy || current[g.key] <= 0 || total <= 1} onClick={() => change(g.key, -1)}>
                <span aria-hidden="true">−</span>
              </Button>
              <output aria-live="polite" className="w-8 text-center text-lg font-medium text-ink">
                {current[g.key]}
              </output>
              <Button variant="secondary" aria-label={`One more in ${g.label}`} disabled={busy || total >= MAX_HOUSEHOLD_SIZE} onClick={() => change(g.key, 1)}>
                <span aria-hidden="true">+</span>
              </Button>
            </span>
          </li>
        ))}
      </ul>

      <fieldset className="grid gap-2">
        <legend className="mb-1 text-sm font-medium text-ink">How much do you usually cook?</legend>
        {LEFTOVER_OPTIONS.map((o) => (
          <label key={o.value} className="flex min-h-11 items-center gap-3 rounded-lg border border-line bg-surface px-3 py-2 text-sm sm:min-h-0">
            <input type="radio" name="leftovers" className="size-5 sm:size-4" checked={leftovers === o.value} disabled={busy} onChange={() => void run(() => onSaveLeftovers(o.value))} />
            <span>
              <span className="font-medium text-ink">{o.label}</span> <span className="text-muted">· {o.hint}</span>
            </span>
          </label>
        ))}
      </fieldset>
    </div>
  );
}
