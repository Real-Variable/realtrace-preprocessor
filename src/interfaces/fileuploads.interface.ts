export interface FileUpload {
  id: string;
  docHash: string;
  docType: string;
  fileSize: number;
  originalName: string;
   uploadedBy: string;      
  uploadedByUser?: string;
  uploadedDate: string;
  status: string;
  remarks: string;
  submittedStatus: boolean;
}
