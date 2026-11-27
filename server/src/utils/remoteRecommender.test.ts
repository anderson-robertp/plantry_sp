import { describe, expect, it } from "@jest/globals";
import { createRemoteRecommender } from "./remoteRecommender.js";
import type { Candidate } from "./recommender.js";

const cand = (id: string, o: Partial<Candidate> = {}): Candidate => ({
  recipeId: id, name: `Recipe ${id}`, course: "main", coverage: 0, canCook: false, missingCount: 5,
  expiringNames: [], lovedBy: 0, daysSinceCooked: null, inPlan: false, totalMinutes: null, ...o,
});
const ok = (body: unknown) => (async () => new Response(JSON.stringify(body), { status: 200 })) as unknown as typeof fetch;
const make = (fetchImpl: typeof fetch, extra = {}) => createRemoteRecommender({ url: "https://r.example/", token: "tok", fetchImpl, ...extra });
const reason = { code: "similar", text: "Similar to meals you like", tone: "good" };

describe("remote recommender", () => {
  it("uses the R answer, with names filled in from our own candidates", async () => {
    const r = make(ok({ recommendations: [{ recipeId: "b", score: 80, reasons: [reason] }, { recipeId: "a", score: 10, reasons: [] }, { recipeId: "ghost", score: 99, reasons: [] }] }));
    const out = await r.recommend([cand("a"), cand("b")], {});
    expect(out.map((x) => x.recipeId)).toEqual(["b", "a"]);
    expect(out[0]).toMatchObject({ name: "Recipe b", engine: "r" });
  });

  it("sends the token and no household or user data", async () => {
    let seen: { url: string; init: RequestInit } | undefined;
    const spy = (async (url: string, init: RequestInit) => { seen = { url, init }; return new Response(JSON.stringify({ recommendations: [] }), { status: 200 }); }) as unknown as typeof fetch;
    await make(spy).recommend([cand("a")], { course: "side", history: { favorites: ["a"], cooked: [] } });
    expect(seen?.url).toBe("https://r.example/recommend");
    expect((seen?.init.headers as Record<string, string>).authorization).toBe("Bearer tok");
    const body = JSON.parse(String(seen?.init.body));
    expect(body.context.course).toBe("side");
    expect(body.history.favorites).toEqual(["a"]);
    expect(Object.keys(body)).toEqual(["context", "history", "recipes"]);
  });

  it("falls back to the rules on an error, a bad reply or a timeout", async () => {
    const failures: typeof fetch[] = [
      (async () => new Response("no", { status: 500 })) as unknown as typeof fetch,
      ok({ nonsense: true }),
      (async () => { throw new Error("offline"); }) as unknown as typeof fetch,
      ((_u: string, init: RequestInit) => new Promise((_res, rej) => init.signal?.addEventListener("abort", () => rej(new Error("aborted"))))) as unknown as typeof fetch,
    ];
    for (const f of failures) {
      const out = await make(f, { timeoutMs: 20 }).recommend([cand("a", { canCook: true, coverage: 1, missingCount: 0 }), cand("b")], {});
      expect(out[0]?.recipeId).toBe("a");
      expect(out[0]?.engine).toBe("rules");
    }
  });

  it("skips the service for a while after a failure", async () => {
    let calls = 0;
    let t = 1000;
    const flaky = (async () => { calls++; return new Response("no", { status: 503 }); }) as unknown as typeof fetch;
    const r = make(flaky, { now: () => t, coolOffMs: 60_000 });
    await r.recommend([cand("a")], {});
    await r.recommend([cand("a")], {});
    expect(calls).toBe(1);
    t += 61_000;
    await r.recommend([cand("a")], {});
    expect(calls).toBe(2);
  });
});
