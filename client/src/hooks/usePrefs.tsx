import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useHousehold } from "../auth/HouseholdContext";
import { api } from "../lib/client";
import { DEFAULT_PREFS, type Prefs, type UnitSystem } from "../lib/convert";
import type { Leftovers, Makeup } from "../lib/portions";

interface HouseholdSettingsBody {
  unitSystem: UnitSystem;
  householdSize?: number | null;
  makeup?: Makeup | null;
  leftovers?: Leftovers;
}

interface PrefsValue {
  /** This person's display preferences. */
  prefs: Prefs;
  /** The household's unit system, used for shopping lists. */
  householdUnitSystem: UnitSystem;
  /** How many people usually eat together; null until someone says. */
  householdSize: number | null;
  /** The same people by age group, when set up. */
  makeup: Makeup | null;
  leftovers: Leftovers;
  ready: boolean;
  savePrefs: (patch: Partial<Prefs>) => Promise<void>;
  saveHouseholdUnitSystem: (value: UnitSystem) => Promise<void>;
  saveHouseholdSize: (value: number) => Promise<void>;
  saveMakeup: (value: Makeup) => Promise<void>;
  saveLeftovers: (value: Leftovers) => Promise<void>;
}

const Ctx = createContext<PrefsValue>({
  prefs: DEFAULT_PREFS,
  householdUnitSystem: "us",
  householdSize: null,
  makeup: null,
  leftovers: "none",
  ready: false,
  savePrefs: async () => undefined,
  saveHouseholdUnitSystem: async () => undefined,
  saveHouseholdSize: async () => undefined,
  saveMakeup: async () => undefined,
  saveLeftovers: async () => undefined,
});

/**
 * Loads this person's preferences and their household's settings once. If either can't be loaded
 * (for example the server hasn't been updated yet), the defaults are used and the app still works.
 */
export function PrefsProvider({ children }: { children: ReactNode }) {
  const { household } = useHousehold();
  const [prefs, setPrefs] = useState<Prefs>(DEFAULT_PREFS);
  const [householdUnitSystem, setHouseholdUnitSystem] = useState<UnitSystem>("us");
  const [householdSize, setHouseholdSize] = useState<number | null>(null);
  const [makeup, setMakeup] = useState<Makeup | null>(null);
  const [leftovers, setLeftovers] = useState<Leftovers>("none");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let alive = true;
    setReady(false);
    Promise.allSettled([
      api.get<Prefs>("/api/me/preferences"),
      api.get<HouseholdSettingsBody>(`/api/households/${household._id}/settings`),
    ]).then(([p, h]) => {
      if (!alive) return;
      if (p.status === "fulfilled") setPrefs(p.value);
      if (h.status === "fulfilled") {
        setHouseholdUnitSystem(h.value.unitSystem);
        setHouseholdSize(h.value.householdSize ?? null);
        setMakeup(h.value.makeup ?? null);
        setLeftovers(h.value.leftovers ?? "none");
      }
      setReady(true);
    });
    return () => {
      alive = false;
    };
  }, [household._id]);

  const savePrefs = useCallback(async (patch: Partial<Prefs>) => {
    setPrefs(await api.patch<Prefs>("/api/me/preferences", patch));
  }, []);

  const saveHouseholdUnitSystem = useCallback(
    async (unitSystem: UnitSystem) => {
      const res = await api.patch<HouseholdSettingsBody>(`/api/households/${household._id}/settings`, { unitSystem });
      setHouseholdUnitSystem(res.unitSystem);
    },
    [household._id]
  );

  const saveHouseholdSize = useCallback(
    async (size: number) => {
      const res = await api.patch<HouseholdSettingsBody>(`/api/households/${household._id}/settings`, { householdSize: size });
      setHouseholdSize(res.householdSize ?? null);
      setMakeup(res.makeup ?? null); // saving a bare total drops the age groups
    },
    [household._id]
  );

  const saveMakeup = useCallback(
    async (m: Makeup) => {
      const res = await api.patch<HouseholdSettingsBody>(`/api/households/${household._id}/settings`, { makeup: m });
      setHouseholdSize(res.householdSize ?? null);
      setMakeup(res.makeup ?? null);
    },
    [household._id]
  );

  const saveLeftovers = useCallback(
    async (l: Leftovers) => {
      const res = await api.patch<HouseholdSettingsBody>(`/api/households/${household._id}/settings`, { leftovers: l });
      setLeftovers(res.leftovers ?? "none");
    },
    [household._id]
  );

  const value = useMemo(
    () => ({ prefs, householdUnitSystem, householdSize, makeup, leftovers, ready, savePrefs, saveHouseholdUnitSystem, saveHouseholdSize, saveMakeup, saveLeftovers }),
    [prefs, householdUnitSystem, householdSize, makeup, leftovers, ready, savePrefs, saveHouseholdUnitSystem, saveHouseholdSize, saveMakeup, saveLeftovers]
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const usePrefs = () => useContext(Ctx);
