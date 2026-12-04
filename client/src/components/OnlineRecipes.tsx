import { useState, type FormEvent } from "react";
import { Badge, Button, ErrorBanner, Field, inputCls, Loading } from "./ui";
import { useAsync } from "../hooks/useAsync";
import { messageOf } from "../lib/api";
import { api } from "../lib/client";
import type { OnlineDetail, OnlineResult } from "../lib/types";

const ATTRIBUTION = "Recipes from TheMealDB";

/** Search a recipe site and add what you like as a placeholder. Nothing but a link is saved. */
export function OnlineSearch({ householdId, onClose, onAdded }: { householdId: string; onClose: () => void; onAdded: () => void }) {
  const base = `/api/households/${householdId}/online-recipes`;
  const [q, setQ] = useState("");
  const [results, setResults] = useState<OnlineResult[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<unknown>(null);
  const [added, setAdded] = useState<Set<string>>(new Set());
  const [adding, setAdding] = useState<string | null>(null);
  const [addProblem, setAddProblem] = useState<string | null>(null);

  const search = async (e: FormEvent) => {
    e.preventDefault();
    if (q.trim().length < 2) return;
    setBusy(true);
    setProblem(null);
    try {
      setResults((await api.get<{ results: OnlineResult[] }>(`${base}/search`, { q: q.trim() })).results);
    } catch (err) {
      setProblem(err);
    } finally {
      setBusy(false);
    }
  };

  const add = async (r: OnlineResult) => {
    setAdding(r.externalId);
    setAddProblem(null);
    try {
      await api.post(`${base}/placeholders`, { provider: r.provider, externalId: r.externalId });
      setAdded((s) => new Set(s).add(r.externalId));
      onAdded();
    } catch (err) {
      setAddProblem(messageOf(err));
    } finally {
      setAdding(null);
    }
  };

  return (
    <div className="grid gap-4">
      <p className="text-sm text-muted">
        Search recipes on TheMealDB. Adding one saves a link to it so you can put it on a meal plan. The ingredients and method stay on their site and are shown here when you open it,
        so these don&rsquo;t count toward shopping lists or &ldquo;What can I cook?&rdquo;.
      </p>
      <form onSubmit={search} className="flex flex-wrap items-end gap-2" noValidate>
        <Field label="Search" htmlFor="online-q" className="min-w-0 flex-1">
          <input id="online-q" className={inputCls} placeholder="chicken, lasagne, soup…" value={q} onChange={(e) => setQ(e.target.value)} />
        </Field>
        <Button type="submit" disabled={busy || q.trim().length < 2}>
          {busy ? "Searching…" : "Search"}
        </Button>
        <Button variant="ghost" onClick={onClose}>
          Close
        </Button>
      </form>

      {problem ? <ErrorBanner error={problem} /> : null}
      {addProblem ? <p role="alert" className="text-sm text-bad">{addProblem}</p> : null}
      {results && results.length === 0 ? <p className="text-sm text-muted">Nothing found for &ldquo;{q.trim()}&rdquo;. Try a simpler word.</p> : null}

      <ul className="grid gap-2 sm:grid-cols-2">
        {results?.map((r) => (
          <li key={r.externalId} className="flex items-center gap-3 rounded-lg border border-line bg-surface p-2">
            {r.thumbnail ? <img src={r.thumbnail} alt="" loading="lazy" className="size-14 shrink-0 rounded-md object-cover" /> : <div className="size-14 shrink-0 rounded-md bg-soft" />}
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{r.title}</p>
              <p className="truncate text-xs text-muted">{[r.category, r.area].filter(Boolean).join(" · ")}</p>
              <a className="text-xs text-accent underline underline-offset-2" href={r.pageUrl} target="_blank" rel="noopener noreferrer">
                Preview
              </a>
            </div>
            {added.has(r.externalId) ? (
              <Badge tone="good">Added</Badge>
            ) : (
              <Button variant="secondary" disabled={adding === r.externalId} onClick={() => add(r)}>
                {adding === r.externalId ? "Adding…" : "Add"}
              </Button>
            )}
          </li>
        ))}
      </ul>
      {results ? <p className="text-xs text-muted">{ATTRIBUTION}</p> : null}
    </div>
  );
}

/** The live recipe behind a placeholder. */
export function OnlineDetailView({ householdId, recipeId }: { householdId: string; recipeId: string }) {
  const { data, error, loading, reload } = useAsync(
    () => api.get<OnlineDetail>(`/api/households/${householdId}/recipes/${recipeId}/online`),
    [householdId, recipeId]
  );
  if (loading && !data) return <Loading label="Loading the recipe…" />;
  if (error)
    return (
      <div className="mt-3">
        <ErrorBanner error={error} onRetry={reload} />
      </div>
    );
  if (!data) return null;

  return (
    <div className="mt-3 grid gap-3 border-t border-line pt-3 text-sm">
      <div className="flex gap-3">
        {data.thumbnail ? <img src={data.thumbnail} alt="" className="size-20 shrink-0 rounded-md object-cover" /> : null}
        <p className="text-muted">{[data.category, data.area].filter(Boolean).join(" · ")}</p>
      </div>
      <div>
        <h3 className="mb-1 text-xs font-semibold uppercase tracking-wider text-muted">Ingredients</h3>
        <ul className="grid gap-0.5">
          {data.ingredients.map((i, n) => (
            <li key={n}>
              {i.measure ? <span className="text-muted">{i.measure} </span> : null}
              {i.name}
            </li>
          ))}
        </ul>
      </div>
      {data.instructions ? (
        <div>
          <h3 className="mb-1 text-xs font-semibold uppercase tracking-wider text-muted">Method</h3>
          <p className="whitespace-pre-line">{data.instructions}</p>
        </div>
      ) : null}
      <p className="text-xs text-muted">
        <a className="text-accent underline underline-offset-2" href={data.pageUrl} target="_blank" rel="noopener noreferrer">
          {ATTRIBUTION}
        </a>
        {data.originalUrl ? (
          <>
            {" · "}
            <a className="text-accent underline underline-offset-2" href={data.originalUrl} target="_blank" rel="noopener noreferrer">
              Original source
            </a>
          </>
        ) : null}
      </p>
    </div>
  );
}
