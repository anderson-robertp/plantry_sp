// src/utils/remoteRecommender.ts
// Ranks recipes with the R service (recommender-r/), and quietly falls back to the built-in rules
// whenever it can't: not configured, slow, down, or answering nonsense.
import { z } from "zod";
import type { Candidate, Context, Recommendation, Recommender } from "./recommender.js";
import { rulesRecommender } from "./recommender.js";

const reply = z.object({
  recommendations: z.array(
    z.object({
      recipeId: z.string(),
      score: z.number().finite(),
      reasons: z
        .array(
          z.object({
            code: z.enum(["can_cook", "almost", "expiring", "favorite", "not_recent", "recent", "in_plan", "quick", "similar"]),
            text: z.string().max(200),
            tone: z.enum(["good", "bad"]),
          })
        )
        .max(10),
    })
  ),
});

export interface RemoteOptions {
  /** Base URL of the R service, e.g. https://plantry-recommender.onrender.com */
  url: string;
  /** Shared secret, sent as a bearer token. */
  token: string;
  /** Give up after this long and use the rules. A sleeping free service needs longer than this. */
  timeoutMs?: number;
  /** After a failure, skip the service for this long so a down engine doesn't slow every request. */
  coolOffMs?: number;
  fetchImpl?: typeof fetch;
  fallback?: Recommender;
  now?: () => number;
}

export function createRemoteRecommender(opts: RemoteOptions): Recommender {
  const timeoutMs = opts.timeoutMs ?? 2500;
  const coolOffMs = opts.coolOffMs ?? 60_000;
  const doFetch = opts.fetchImpl ?? fetch;
  const fallback = opts.fallback ?? rulesRecommender;
  const now = opts.now ?? Date.now;
  const endpoint = `${opts.url.replace(/\/+$/, "")}/recommend`;
  let failedAt = Number.NEGATIVE_INFINITY;

  return {
    async recommend(candidates: readonly Candidate[], ctx: Context): Promise<Recommendation[]> {
      if (candidates.length === 0 || now() - failedAt < coolOffMs) return fallback.recommend(candidates, ctx);

      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      try {
        const res = await doFetch(endpoint, {
          method: "POST",
          headers: { "content-type": "application/json", authorization: `Bearer ${opts.token}` },
          // ids and numbers only: no names, no household or user ids
          body: JSON.stringify({
            context: { course: ctx.course ?? null, maxMinutes: ctx.maxMinutes ?? null },
            history: ctx.history ?? { favorites: [], cooked: [] },
            recipes: candidates.map((c) => ({
              id: c.recipeId,
              name: c.name,
              course: c.course,
              coverage: c.coverage,
              canCook: c.canCook,
              missingCount: c.missingCount,
              expiringNames: c.expiringNames,
              lovedBy: c.lovedBy,
              daysSinceCooked: c.daysSinceCooked,
              inPlan: c.inPlan,
              totalMinutes: c.totalMinutes,
              ingredients: c.ingredientIds ?? [],
              tags: c.tags ?? [],
            })),
          }),
          signal: controller.signal,
        });
        if (!res.ok) throw new Error(`recommender answered ${res.status}`);
        const parsed = reply.parse(await res.json());

        const byId = new Map(candidates.map((c) => [c.recipeId, c]));
        const out: Recommendation[] = [];
        for (const r of parsed.recommendations) {
          const known = byId.get(r.recipeId);
          if (known) out.push({ recipeId: r.recipeId, name: known.name, score: r.score, reasons: r.reasons, engine: "r" });
        }
        return out;
      } catch (error) {
        failedAt = now();
        console.warn(JSON.stringify({ event: "recommender.fallback", reason: error instanceof Error ? error.message : String(error) }));
        return fallback.recommend(candidates, ctx);
      } finally {
        clearTimeout(timer);
      }
    },
  };
}

/** The R service if both settings exist, otherwise the built-in rules. */
export function recommenderFromEnv(env: NodeJS.ProcessEnv = process.env): Recommender {
  const url = env.RECOMMENDER_URL?.trim();
  const token = env.RECOMMENDER_TOKEN?.trim();
  if (!url || !token) return rulesRecommender;
  const timeout = Number(env.RECOMMENDER_TIMEOUT_MS);
  return createRemoteRecommender({ url, token, ...(Number.isFinite(timeout) && timeout > 0 ? { timeoutMs: timeout } : {}) });
}
