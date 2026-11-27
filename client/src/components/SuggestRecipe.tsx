import { useState } from "react";
import { Badge, Button } from "./ui";
import { messageOf } from "../lib/api";
import { api } from "../lib/client";
import type { RecipeSubmissionStatus } from "../lib/types";

/**
 * "Suggest for the shared catalog" on one recipe, and where the suggestion stands.
 * Recipes copied from a web page or the shared catalog can't be suggested, so nothing shows for them.
 */
export function SuggestRecipe({
  base,
  recipeId,
  sourceUrl,
  sourceRecipeId,
  status,
  onChanged,
}: {
  /** /api/households/:id */
  base: string;
  recipeId: string;
  sourceUrl?: string | undefined;
  sourceRecipeId?: string | undefined;
  status: RecipeSubmissionStatus | undefined;
  onChanged: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  const run = async (fn: () => Promise<unknown>) => {
    setBusy(true);
    setProblem(null);
    try {
      await fn();
      onChanged();
    } catch (e) {
      setProblem(messageOf(e));
    } finally {
      setBusy(false);
    }
  };

  if (status?.status === "approved") return <p className="mt-2 text-xs text-muted"><Badge tone="good">In the shared catalog</Badge> Thanks for sharing this one.</p>;
  if (sourceUrl || sourceRecipeId) return null;

  if (status?.status === "submitted") {
    return (
      <p className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted">
        <Badge tone="warn">Suggested</Badge> Waiting for review.
        <Button variant="ghost" disabled={busy} onClick={() => run(() => api.del(`${base}/recipe-submissions/${status._id}`))}>
          Withdraw
        </Button>
        {problem ? <span role="alert" className="text-bad">{problem}</span> : null}
      </p>
    );
  }

  return (
    <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted">
      {status?.status === "rejected" ? (
        <span>
          <Badge tone="bad">Not added</Badge> {status.rejectReason ?? "The reviewer didn't add it."}
        </span>
      ) : null}
      <Button variant="ghost" disabled={busy} onClick={() => run(() => api.post(`${base}/recipes/${recipeId}/submissions`, {}))}>
        {status?.status === "rejected" ? "Suggest again" : "Suggest for the shared catalog"}
      </Button>
      {problem ? <span role="alert" className="text-bad">{problem}</span> : null}
    </div>
  );
}
