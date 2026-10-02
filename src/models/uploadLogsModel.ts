import { model, Schema, Document } from 'mongoose';
import { uploadLogs } from '@interfaces/uploadLogs.interface';

const uploadLogsSchema: Schema = new Schema(
  {
    docId: { type: Schema.Types.ObjectId, ref: 'filemanagers' },
    docHash: {
      type: String,
      required: true,
    },
    docType: {
      type: String,
      required: true,
    },
    purchaseOrderNumber: {
      type: String,
      required: true,
    },
    preCheckValidationStatus: {
      type: String,
      required: true,
    },
    preCheckValidationMessage: [{ type: String }],
  },
  {
    timestamps: true,
  },
);

const uploadLogsModel = model<uploadLogs & Document>('uploadlogs', uploadLogsSchema);

export default uploadLogsModel;
