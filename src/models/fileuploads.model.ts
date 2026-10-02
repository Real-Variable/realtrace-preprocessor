import { model, Schema, Document } from 'mongoose';
import { FileUpload } from '@interfaces/fileuploads.interface';

const fileManagerSchema: Schema = new Schema(
  {
    id: {
      type: String,
      required: true,
      unique: true,
    },
    docHash: {
      type: String,
      required: true,
    },
    docType: {
      type: String,
      required: true,
    },
    fileSize: {
      type: Number,
      required: true,
    },
    originalName: {
      type: String,
      required: true,
    },
    uploadedBy: {
      type: String,
      required: true,
    },
    uploadedByUser: {
      type: String,
    },
    uploadedDate: {
      type: Date,
      required: true,
    },
    status: {
      type: String,
      required: true,
    },
    remarks: {
      type: String,
      required: true,
    },
    submittedStatus: {
      type: Boolean,
      defalut: false,
    },
  },
  {
    timestamps: true,
  },
);

const fileManagerModel = model<FileUpload & Document>('filemanagers', fileManagerSchema);

export default fileManagerModel;
