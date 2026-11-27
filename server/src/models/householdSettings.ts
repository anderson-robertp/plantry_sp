import mongoose, { Document, Schema, Types } from "mongoose";
import { LEFTOVER_CHOICES, UNIT_SYSTEM_CHOICES, type LeftoverChoice, type Makeup, type UnitSystemChoice } from "../utils/settings.js";

/** A household's shared settings; one document per household, created the first time they are saved. */
export interface IHouseholdSettings extends Document {
  householdId: Types.ObjectId;
  unitSystem?: UnitSystemChoice | undefined;
  householdSize?: number | undefined;
  makeup?: Makeup | undefined;
  leftovers?: LeftoverChoice | undefined;
}

const schema = new Schema<IHouseholdSettings>(
  {
    householdId: { type: Schema.Types.ObjectId, ref: "Household", required: true, unique: true },
    unitSystem: { type: String, enum: UNIT_SYSTEM_CHOICES },
    householdSize: { type: Number, min: 1, max: 30, validate: Number.isInteger },
    makeup: {
      type: new Schema(
        {
          adults: { type: Number, min: 0, max: 30, required: true },
          teens: { type: Number, min: 0, max: 30, required: true },
          kids: { type: Number, min: 0, max: 30, required: true },
          toddlers: { type: Number, min: 0, max: 30, required: true },
        },
        { _id: false }
      ),
    },
    leftovers: { type: String, enum: LEFTOVER_CHOICES },
  },
  { timestamps: true }
);

export const HouseholdSettings = mongoose.model<IHouseholdSettings>("HouseholdSettings", schema);
