export interface shipmentRegistrations {
  containerNumber: string;
  carrierName: string;
  carrierId: string;
  shipmentReference: string;
  invoiceNumber: string;
  mblNumber: string;
  bookingNumber: string;
  shipmentMode: string;
  hblNumber: string;
  incoTerms: string;
  shipperId: string;
  consigneeId: string;
  forwarderId: string;
  shipmentOrigin: string;
  shipmentDestination: string;
  actualETA: string;
  totalPack: string;
  packUOM: string;
  totalWeight: string;
  weightUOM: string;
  totalVolume: string;
  volumeUOM: string;
  vesselId: string;
  portOfOrigin: string;
  portOfDestination: string;
  date: string;
  createdBy: string;



  bactualETA?: string; 
  scheduledDeliveryDate: string;
  initialWarehouse: string;
  pickupDate: string;
  creationDate: string;
  updatedBy: string;
  updationDate: string;
  activeStatus: string;
  deleted: boolean;
}