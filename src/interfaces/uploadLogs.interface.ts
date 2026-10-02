import { Types } from 'mongoose';
export interface uploadLogs {
  id: string;
  docId: string;
  docHash: string;
  docType: string;
  purchaseOrderNumber: string;
  preCheckValidationStatus: string;
  preCheckValidationMessage: string[];
}
