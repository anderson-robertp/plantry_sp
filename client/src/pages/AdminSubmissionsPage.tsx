import { useEffect, useId, useState } from "react";
import { AdminNav } from "../components/AdminNav";
import { Badge, Button, Card, EmptyState, ErrorBanner, Field, inputCls, Loading, PageHeader } from "../components/ui";
import { useAsync } from "../hooks/useAsync";
import { api } from "../lib/client";
import { amount } from "../lib/format";
import type { AdminList, SubmissionDetail, SubmissionListItem } from "../lib/types";

type Status = "submitted" | "approved" | "rejected";
const STATUS_LABEL: Record<Status, string> = { submitted: "Waiting", approved: "Added", rejected: "Not added" };

function useDebounced<T>(value: T, ms = 300): T {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

export function AdminSubmissionsPage() {
  const [status, setStatus] = useState<Status>("submitted");
  const [open, setOpen] = useState<string | null>(null);
  const list = useAsync(() => api.get<{ total: number; items: SubmissionListItem[] }>("/api/admin/submissions", { status }), [status]);

  return (
    <>
      <PageHeader title="Recipe suggestions" subtitle="Recipes households have suggested for the shared catalog. Nothing is shared until you approve it." />
      <AdminNav />

      <div role="group" aria-label="Show" className="mb-4 flex gap-2">
        {(Object.keys(STATUS_LABEL) as Status[]).map((s) => (
          <button
            key={s}
            type="button"
            aria-pressed={status === s}
            onClick={() => {
              setStatus(s);
              setOpen(null);
            }}
            className={`rounded-full border px-3 py-1 text-xs font-medium ${status === s ? "border-accent bg-accent text-accent-ink" : "border-line bg-surface text-muted hover:text-ink"}`}
          >
            {STATUS_LABEL[s]}
          </button>
        ))}
      </div>

      {list.loading && !list.data ? <Loading /> : null}
      {list.error ? <ErrorBanner error={list.error} onRetry={list.reload} /> : null}
      {list.data && list.data.items.length === 0 ? <EmptyState title="Nothing here" body={status === "submitted" ? "No recipes are waiting for review." : "Nothing in this list yet."} /> : null}

      <ul className="grid gap-2">
        {list.data?.items.map((s) => (
          <li key={s._id} className="rounded-xl border border-line bg-surface p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate font-medium">{s.name}</p>
                <p className="text-xs text-muted">Suggested {new Date(s.createdAt).toLocaleDateString()}</p>
              </div>
              <Button variant="secondary" onClick={() => setOpen(open === s._id ? null : s._id)} aria-expanded={open === s._id}>
                {open === s._id ? "Close" : status === "submitted" ? "Review" : "View"}
              </Button>
            </div>
            {open === s._id ? (
              <Review
                id={s._id}
                onDone={() => {
                  setOpen(null);
                  list.reload();
                }}
              />
            ) : null}
          </li>
        ))}
      </ul>
    </>
  );
}

function Review({ id, onDone }: { id: string; onDone: () => void }) {
  const { data, error, loading, reload } = useAsync(() => api.get<SubmissionDetail>(`/api/admin/submissions/${id}`), [id]);
  const [mappings, setMappings] = useState<Record<string, string>>({});
  const [mappedNames, setMappedNames] = useState<Record<string, string>>({});
  const [dropped, setDropped] = useState<Set<number>>(new Set());
  const [name, setName] = useState<string | null>(null);
  const [tags, setTags] = useState<string | null>(null);
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<unknown>(null);

  if (loading && !data) return <p className="mt-3 text-sm text-muted">Loading…</p>;
  if (error) return <div className="mt-3"><ErrorBanner error={error} onRetry={reload} /></div>;
  if (!data) return null;

  const waiting = data.status === "submitted";
  const unresolved = data.lines.filter((l) => !l.shared && !mappings[l.ingredientId] && !dropped.has(l.index));
  const nameNow = name ?? data.recipe.name;
  const tagsNow = tags ?? data.recipe.tags.join(", ");

  const run = async (fn: () => Promise<unknown>) => {
    setBusy(true);
    setProblem(null);
    try {
      await fn();
      onDone();
    } catch (e) {
      setProblem(e);
    } finally {
      setBusy(false);
    }
  };

  const approve = () =>
    run(() =>
      api.post(`/api/admin/submissions/${id}/approve`, {
        mappings,
        dropLines: [...dropped],
        edits: {
          name: nameNow.trim(),
          tags: tagsNow.split(",").map((t) => t.trim()).filter(Boolean),
        },
      })
    );

  return (
    <div className="mt-3 grid gap-4 border-t border-line pt-3 text-sm">
      {data.status === "rejected" && data.rejectReason ? <p className="text-muted">Not added: {data.rejectReason}</p> : null}
      {data.status === "approved" ? <p className="text-muted">This recipe is in the shared catalog.</p> : null}
      {data.note ? <p className="text-muted">Their note: {data.note}</p> : null}

      {data.possibleDuplicates.length > 0 ? (
        <p role="status" className="rounded-lg bg-warn-bg px-3 py-2 text-warn">
          The shared catalog already has a recipe with this name: {data.possibleDuplicates.map((d) => d.name).join(", ")}. Check it isn't a duplicate.
        </p>
      ) : null}

      {waiting ? (
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Name" htmlFor={`n-${id}`}>
            <input id={`n-${id}`} className={inputCls} value={nameNow} onChange={(e) => setName(e.target.value)} />
          </Field>
          <Field label="Tags" htmlFor={`t-${id}`} hint="Comma separated. Add side, dessert, appetizer or drink so suggestions know its course.">
            <input id={`t-${id}`} className={inputCls} value={tagsNow} onChange={(e) => setTags(e.target.value)} />
          </Field>
        </div>
      ) : (
        <p className="font-medium">{data.recipe.name}</p>
      )}
      <p className="text-muted">
        Serves {data.recipe.servings}
        {data.recipe.description ? ` · ${data.recipe.description}` : ""}
      </p>

      <div>
        <h3 className="mb-1 text-xs font-semibold uppercase tracking-wider text-muted">Ingredients</h3>
        <ul className="grid gap-2">
          {data.lines.map((l) => (
            <li key={l.index} className={`rounded-lg border border-line p-2 ${dropped.has(l.index) ? "opacity-50" : ""}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span>
                  {l.ingredientName} {l.optional ? <Badge>optional</Badge> : null}
                  {l.shared ? null : <Badge tone="warn">household only</Badge>}
                </span>
                <span className="text-muted">{l.toTaste ? "to taste" : amount(l.quantity, l.unit)}</span>
              </div>
              {waiting && !l.shared ? (
                <div className="mt-2 grid gap-2">
                  <MapIngredient
                    chosenName={mappedNames[l.ingredientId]}
                    disabled={dropped.has(l.index)}
                    onPick={(sharedId, sharedName) => {
                      setMappings((m) => ({ ...m, [l.ingredientId]: sharedId }));
                      setMappedNames((m) => ({ ...m, [l.ingredientId]: sharedName }));
                    }}
                  />
                  <label className="flex items-center gap-2 text-xs text-muted">
                    <input
                      type="checkbox"
                      checked={dropped.has(l.index)}
                      onChange={(e) =>
                        setDropped((d) => {
                          const n = new Set(d);
                          if (e.target.checked) n.add(l.index);
                          else n.delete(l.index);
                          return n;
                        })
                      }
                    />
                    Leave this line out
                  </label>
                </div>
              ) : null}
            </li>
          ))}
        </ul>
        {waiting ? (
          <p className="mt-2 text-xs text-muted">
            Can't find a match? <a className="text-accent underline underline-offset-2" href="/admin/ingredients" target="_blank" rel="noopener noreferrer">Create a shared ingredient</a> in a new tab, then search for it here.
          </p>
        ) : null}
      </div>

      <div>
        <h3 className="mb-1 text-xs font-semibold uppercase tracking-wider text-muted">Steps</h3>
        <ol className="grid list-decimal gap-1 pl-5">
          {data.recipe.steps.map((s, i) => (
            <li key={i}>{s}</li>
          ))}
        </ol>
      </div>

      {problem ? <ErrorBanner error={problem} /> : null}

      {waiting ? (
        rejecting ? (
          <div className="grid gap-2">
            <Field label="Why isn't it being added?" htmlFor={`r-${id}`} hint="The household will see this.">
              <textarea id={`r-${id}`} className={inputCls} rows={2} value={reason} onChange={(e) => setReason(e.target.value)} />
            </Field>
            <div className="flex gap-2">
              <Button variant="danger" disabled={busy || reason.trim().length < 3} onClick={() => run(() => api.post(`/api/admin/submissions/${id}/reject`, { reason: reason.trim() }))}>
                Don't add
              </Button>
              <Button variant="ghost" onClick={() => setRejecting(false)}>
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            <Button disabled={busy || unresolved.length > 0 || nameNow.trim() === ""} onClick={approve}>
              {busy ? "Adding…" : "Add to shared catalog"}
            </Button>
            <Button variant="secondary" onClick={() => setRejecting(true)}>
              Don't add
            </Button>
            {unresolved.length > 0 ? <span className="text-xs text-muted">{unresolved.length} ingredient{unresolved.length === 1 ? "" : "s"} still need a match or to be left out.</span> : null}
          </div>
        )
      ) : null}
    </div>
  );
}

/** Search the shared catalog and pick the ingredient a household-only one should become. */
function MapIngredient({ chosenName, disabled, onPick }: { chosenName: string | undefined; disabled: boolean; onPick: (id: string, name: string) => void }) {
  const inputId = useId();
  const [q, setQ] = useState("");
  const term = useDebounced(q.trim());
  const { data } = useAsync(
    () => (term.length >= 2 ? api.get<AdminList>("/api/admin/ingredients", { search: term, limit: 6 }) : Promise.resolve(null)),
    [term]
  );

  return (
    <div className="grid gap-1">
      <label className="text-xs text-muted" htmlFor={inputId}>
        {chosenName ? <>Using <strong className="text-ink">{chosenName}</strong>. Search to change it.</> : "Use this shared ingredient instead:"}
      </label>
      <input id={inputId} className={inputCls} placeholder="Search the shared catalog…" disabled={disabled} value={q} onChange={(e) => setQ(e.target.value)} />
      {data && data.items.length > 0 ? (
        <ul className="grid gap-1">
          {data.items.map((i) => (
            <li key={i._id}>
              <button
                type="button"
                className="min-h-11 w-full rounded-md border border-line bg-surface px-3 py-1.5 text-left text-sm hover:bg-soft sm:min-h-0"
                onClick={() => {
                  onPick(i._id, i.name);
                  setQ("");
                }}
              >
                {i.name}
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
