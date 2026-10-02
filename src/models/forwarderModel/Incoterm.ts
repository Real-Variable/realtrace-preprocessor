import mongoose, { Schema, Document } from 'mongoose';

export interface Incoterm extends Document {
  terms: string;
}

const IncotermSchema: Schema = new Schema(
  {
    terms: {
      type: [String],
      required: true
    }
  },
  {
    collection: 'incoterms',
    timestamps: true
  }

);

export const IncotermModel = mongoose.model<Incoterm>('Incoterm', IncotermSchema);
