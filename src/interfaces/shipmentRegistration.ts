export interface ExcelDataForShipmentRegistration {
  shipmentMode: string;
  carrierName: string;
  containerNumber: string;
  mblNumber: string;
  bookingNumber: string;
  shipmentType: string;
  itemName: string;
  quantity: string;
  uom: string;
  hblNumber: string;
  shipmentReference: string;
  actualETA: string;
  totalPackage: string;
  totalWeight: string;
  packageUOM: string;
  totalVolume: string;
  volumeUom: string;
  weightUom: string;
  invoiceNumber: string;
  incoTerms: string;
  shipperName: string;
  consigneeName: string;
  bactualETA: string;
  scheduledDeliveryDate: string;
  warehouse: string;
  pickupDate: string;

  notifyToNames: string[] | string;
  notifyToEmails: string[] | string;
  notify: notify[];
  createdBy: string;
  errorStatus: boolean | false;
  errorFieldName: string | null;
  error: string | null;
}

export interface ExcelDataForAirShipmentRegistration {
  shipmentMode: string;
  mawbNumber: string;
  invoiceNumber: string;
  shipperName: string;
  consigneeName: string;
  notifyToNames: string[] | string;
  notifyToEmails: string[] | string;
  notify?: notify[];
  createdBy: string;
  errorStatus: boolean | false;
  errorFieldName: string | null;
  error: string | null;
}

export interface notify {
  identifier: string;
  email: string;
}
export interface ShipmentRegistration {
  shipmentRegistrationType: string; //byContainer / byAwb
  carrierName: string; //*
  containerNumber: string; //if ocean *
  shipmentReferenceNo: string; //Optional
  invoiceNumber: string; //*
  mode: string; //O
  awbNumber: string; //if air *
  flightNumber: string; //O
  hawbNumber: string; //O
  mblNumber: string; //*
  bookingNumber: string; //O
  shipmentType: string; //O
  itemName: string; //O
  itemQuantity: string; //O
  UOM: string; //O
  shipmentMode: string; //INTERMODAL_SHIPMENT / AIR_SHIPMENT
  hblNumber: string; //O
  incoTerms: string; //*
  shipperName: string; //*
  consigneeName: string; //*
  actualETA: string; //O
  totalPack: string; //O
  packUOM: string; //O
  totalWeight: string; //O
  weightUOM: string; //O
  totalVolume: string; //O
  volumeUOM: string; //O
  vesselImo: string; //O
  vesselMmsi: string; //O
  portOfOrigin: string; //O
  portOfDestination: string; //O
  identifier: string; //O
  email: string; //O
  notify: notify[]; //O
  errorStatus: boolean | false;
  errorFieldName: string | null;
  error: string | null;
}
export interface linesightShipmentData {
  shipmentRegistrationType: string;
  shipmentMode: string;
  carrierName: string;
  containerNumber: string;
  mblNumber: string;
  invoiceNumber: string;
  incoTerms: string;
  shipperName: string;
  consigneeName: string;
  errorStatus?: boolean;
  errorFieldName?: string | null;
  error?: string | null;
  createdBy: string;
  notifyToNames: string[] | string;
  notifyToEmails: string[] | string;
}
