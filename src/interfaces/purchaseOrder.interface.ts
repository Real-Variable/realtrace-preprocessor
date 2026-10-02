export interface PurchaseOrder {
  uid: string;
  qrImage: string;
  poID: string;
  purchaseOrderNumber: string;
  purchaseOrderDate: string;
  supplierId: string;
  supplierName: string;
  customerId: string;
  customerName: string;
  shipToAddress: string;
  purchaseOrderVersion: string;
  createdBy: string;
  createdDate: string;
  updatedBy: string;
  updatedDate: string;
  activeStatus: string;
  currentPoStatus: string;
  shippedBySelf: string;
}
