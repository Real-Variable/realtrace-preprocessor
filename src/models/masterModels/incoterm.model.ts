import { model, Schema, Document } from 'mongoose';
import { incoterm } from '@/interfaces/master.interface';

const incotermSchema: Schema = new Schema(
    {
        incotermName: {
            type: String,
            required: true,
        }
    },
    {
        timestamps: true,
    },
);

const incotermModel = model<incoterm & Document>('masterIncoterms', incotermSchema, 'masterIncoterms');

export default incotermModel;
