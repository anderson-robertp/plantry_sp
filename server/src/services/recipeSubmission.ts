import { Types } from "mongoose";
import { GlobalRecipe } from "../models/globalRecipe.js";
import { Ingredient } from "../models/ingredient.js";
import { Recipe } from "../models/recipe.js";
import { RecipeSubmission } from "../models/recipeSubmission.js";
import { AppError, NotFoundError } from "../utils/errors.js";
import { escapeRegExp } from "../utils/text.js";
import {
  checkSubmittable,
  planApproval,
  snapshotFromRecipe,
  type RecipeSnapshot,
  type SubmissionStatus,
} from "../utils/submission.js";
import { createRecipeInput } from "../validation/recipe.js";
import type { ApproveInput } from "../validation/submission.js";
import { createGlobalRecipe } from "./recipe.js";

const isDuplicateKey = (e: unknown) => typeof e === "object" && e !== null && (e as { code?: number }).code === 11000;

// ---------- households ----------

export async function submitRecipe(userId: string, householdId: string, recipeId: string, note?: string) {
  const recipe = await Recipe.findOne({ _id: recipeId, householdId }).lean();
  if (!recipe) throw new NotFoundError("Recipe not found");

  // (cast: the recipe model types `steps` as `[String]`, which TypeScript treats as a different type from string[])
  const eligible = checkSubmittable(recipe as never);
  if (!eligible.ok) throw new AppError(eligible.message, 422, eligible.code);

  try {
    const created = await RecipeSubmission.create({
      householdId,
      recipeId,
      submittedBy: userId,
      status: "submitted",
      ...(note ? { note } : {}),
      snapshot: snapshotFromRecipe(recipe as never),
    });
    return summary(created.toObject());
  } catch (error) {
    if (isDuplicateKey(error)) {
      throw new AppError("This recipe has already been suggested and is waiting for review.", 409, "already_submitted");
    }
    throw error;
  }
}

/** Only while it is still waiting. */
export async function withdrawSubmission(householdId: string, submissionId: string) {
  const res = await RecipeSubmission.deleteOne({ _id: submissionId, householdId, status: "submitted" });
  if (res.deletedCount === 0) throw new NotFoundError("No waiting suggestion found");
}

/** The latest suggestion for each recipe, so the recipe screen can show where things stand. */
export async function listHouseholdSubmissions(householdId: string) {
  const rows = await RecipeSubmission.find({ householdId }).sort({ createdAt: -1 }).limit(500).lean();
  const seen = new Set<string>();
  const latest = rows.filter((r) => {
    const k = String(r.recipeId);
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
  return { items: latest.map(summary) };
}

function summary(r: {
  _id: unknown;
  recipeId: unknown;
  status: string;
  rejectReason?: string | undefined;
  createdAt: Date;
}) {
  return {
    _id: String(r._id),
    recipeId: String(r.recipeId),
    status: r.status,
    ...(r.rejectReason ? { rejectReason: r.rejectReason } : {}),
    createdAt: r.createdAt,
  };
}

// ---------- admins ----------

export async function adminListSubmissions(query: { status: SubmissionStatus; page: number; limit: number }) {
  const filter = { status: query.status };
  const [rows, total] = await Promise.all([
    RecipeSubmission.find(filter)
      .sort({ createdAt: 1 })
      .skip((query.page - 1) * query.limit)
      .limit(query.limit)
      .select("householdId recipeId status createdAt snapshot.name snapshot.servings")
      .lean(),
    RecipeSubmission.countDocuments(filter),
  ]);
  return {
    total,
    items: rows.map((r) => ({
      _id: String(r._id),
      status: r.status,
      name: (r.snapshot as { name?: string } | undefined)?.name ?? "Untitled",
      createdAt: r.createdAt,
    })),
  };
}

/** Which of these ingredients are shared (householdId null), with their names. */
async function ingredientKinds(ids: readonly string[]) {
  const docs = await Ingredient.find({ _id: { $in: [...new Set(ids)] } })
    .select("name category householdId")
    .lean();
  return new Map(docs.map((d) => [String(d._id), { name: d.name, shared: d.householdId == null }]));
}

/** One suggestion, with a check on every line so the admin sees what needs mapping. */
export async function adminGetSubmission(submissionId: string) {
  const sub = await RecipeSubmission.findById(submissionId).lean();
  if (!sub) throw new NotFoundError("Suggestion not found");
  const snap = sub.snapshot as unknown as RecipeSnapshot;
  const kinds = await ingredientKinds(snap.ingredients.map((l) => l.ingredientId));
  const duplicates = await GlobalRecipe.find({ name: { $regex: `^${escapeRegExp(snap.name)}$`, $options: "i" } })
    .select("name")
    .limit(5)
    .lean();

  return {
    _id: String(sub._id),
    status: sub.status,
    note: sub.note,
    rejectReason: sub.rejectReason,
    createdAt: sub.createdAt,
    globalRecipeId: sub.globalRecipeId ? String(sub.globalRecipeId) : undefined,
    recipe: { ...snap, ingredients: undefined },
    lines: snap.ingredients.map((l, index) => ({
      index,
      ...l,
      ingredientName: kinds.get(l.ingredientId)?.name ?? "Deleted ingredient",
      shared: kinds.get(l.ingredientId)?.shared === true,
    })),
    possibleDuplicates: duplicates.map((d) => ({ _id: String(d._id), name: d.name })),
  };
}

export async function adminApproveSubmission(adminId: string, submissionId: string, input: ApproveInput) {
  const sub = await RecipeSubmission.findById(submissionId).lean();
  if (!sub) throw new NotFoundError("Suggestion not found");
  if (sub.status !== "submitted") throw new AppError("This suggestion has already been reviewed.", 409, "already_reviewed");
  const snap = sub.snapshot as unknown as RecipeSnapshot;

  // every ingredient the final recipe could use must be shared
  const involved = [...snap.ingredients.map((l) => l.ingredientId), ...Object.values(input.mappings)];
  const kinds = await ingredientKinds(involved);
  const sharedIds = new Set([...kinds].filter(([, k]) => k.shared).map(([id]) => id));

  const plan = planApproval(snap, input.mappings, new Set(input.dropLines), sharedIds);
  if (plan.needsMapping.length > 0) {
    throw new AppError(
      "Some ingredients belong only to the household. Map each to a shared ingredient or leave it out.",
      422,
      "needs_mapping",
      { lines: plan.needsMapping }
    );
  }

  const edits = input.edits;
  const body = createRecipeInput.parse({
    name: edits.name ?? snap.name,
    description: edits.description ?? snap.description,
    servings: edits.servings ?? snap.servings,
    steps: edits.steps ?? snap.steps,
    tags: edits.tags ?? snap.tags,
    prepTimeMinutes: edits.prepTimeMinutes ?? snap.prepTimeMinutes,
    cookTimeMinutes: edits.cookTimeMinutes ?? snap.cookTimeMinutes,
    imageUrl: edits.imageUrl,
    ingredients: plan.lines,
  });

  const global = await createGlobalRecipe(body);

  // claim it; if someone else reviewed meanwhile, undo
  const claimed = await RecipeSubmission.findOneAndUpdate(
    { _id: submissionId, status: "submitted" },
    {
      $set: {
        status: "approved",
        reviewedBy: new Types.ObjectId(adminId),
        reviewedAt: new Date(),
        globalRecipeId: global._id,
      },
    },
    { returnDocument: "after" }
  ).lean();
  if (!claimed) {
    await GlobalRecipe.deleteOne({ _id: global._id });
    throw new AppError("This suggestion has already been reviewed.", 409, "already_reviewed");
  }
  return { globalRecipeId: String(global._id), submissionId: String(claimed._id) };
}

export async function adminRejectSubmission(adminId: string, submissionId: string, reason: string) {
  const res = await RecipeSubmission.findOneAndUpdate(
    { _id: submissionId, status: "submitted" },
    { $set: { status: "rejected", rejectReason: reason, reviewedBy: new Types.ObjectId(adminId), reviewedAt: new Date() } },
    { returnDocument: "after" }
  ).lean();
  if (!res) throw new AppError("No waiting suggestion found.", 409, "already_reviewed");
  return summary(res);
}