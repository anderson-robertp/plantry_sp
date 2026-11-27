import mongoose, { Document, Schema, Types } from "mongoose";
import { SUBMISSION_STATUSES, type RecipeSnapshot, type SubmissionStatus } from "../utils/submission.js";

/** A household's suggestion that one of its recipes join the shared catalog. */
export interface IRecipeSubmission extends Document {
  householdId: Types.ObjectId;
  recipeId: Types.ObjectId;
  submittedBy: Types.ObjectId;
  status: SubmissionStatus;
  note?: string | undefined;
  /** The recipe as it was when submitted. */
  snapshot: RecipeSnapshot;
  rejectReason?: string | undefined;
  reviewedBy?: Types.ObjectId | undefined;
  reviewedAt?: Date | undefined;
  /** Set when approved: the shared recipe that was created. */
  globalRecipeId?: Types.ObjectId | undefined;
  createdAt: Date;
  updatedAt: Date;
}

const schema = new Schema<IRecipeSubmission>(
  {
    householdId: { type: Schema.Types.ObjectId, ref: "Household", required: true, index: true },
    recipeId: { type: Schema.Types.ObjectId, ref: "Recipe", required: true },
    submittedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    status: { type: String, enum: SUBMISSION_STATUSES, default: "submitted", required: true },
    note: { type: String, trim: true, maxlength: 500 },
    snapshot: { type: Schema.Types.Mixed, required: true },
    rejectReason: { type: String, trim: true, maxlength: 500 },
    reviewedBy: { type: Schema.Types.ObjectId, ref: "User" },
    reviewedAt: Date,
    globalRecipeId: { type: Schema.Types.ObjectId, ref: "GlobalRecipe" },
  },
  { timestamps: true }
);

// at most one waiting suggestion per recipe
schema.index({ recipeId: 1 }, { unique: true, partialFilterExpression: { status: "submitted" } });
schema.index({ status: 1, createdAt: 1 });

export const RecipeSubmission = mongoose.model<IRecipeSubmission>("RecipeSubmission", schema);
