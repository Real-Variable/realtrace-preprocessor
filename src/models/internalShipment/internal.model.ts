import mongoose, { Schema, Document } from "mongoose";

export interface IInternalShipmentRaw extends Document {
  TITLE: string;
  INVOICE_NO: string;
  SHIPMENT_DATE: string;
  SHIPPING_MODE: string;
  SHIPPING_COMPANY: string;
  TRUCK_PLATE_NO: string;
  FLIGHT_NO: string;
  VESSEL_NAME: string;
  PORT_OF_LOADING: string;
  PORT_OF_DISCHARGE: string;
  PROMISED_ARR_DATE: string;
  SHIPPER: string;
  CONSIGNEE: string;
  PLACE_OF_DELIVERY: string;
  CUSTOMS_ATR: string;

  ITEM_DET: {
    ASN_NO: string;
    ORDER_NO: string;
    CONTAINER_NO: string;
    QUANTITY: string;
    DESCRIPTION_OF_GOODS: string;
    NET_KG: string;
    GROSS_KG: string;
    PALLETS: string;
    CUSTOMER_PN: string;
  }[];

  TOTAL_QTY_PC: string;
  TOTAL_NET_KG: string;
  TOTAL_GROS_KG: string;
  TOTAL_PALLET: string;
  HS_CODE: string;
  INCOTERM: string;

  TOTAL_BASE_PALLET: string;
  TOTAL_TOP_FRAME: string;
  TOTAL_PLASTIC_SEPERATORS: string;

  TOTAL_W_BASE_PALLETS: string;
  TOTAL_W_TOP_FRAMES: string;
  TOTAL_W_PLASTIC_SEPERATORS: string;
  TOTAL_W_RETURNABLE: string;
  TOTAL_W_GROSS: string;

  VATID: string;
  FOOTER_PALLET_DIMENSION: string;
  EXPORT_NUMBER: string;
  CUSTOMS_POINT: string;

  CONTACT_NAME: string;
  CONTACT_PHONE: string;
  CONTACT_EMAIL: string;
  CONTACT_PERSON: string;

  HOL_WEB_ADRESS: string;
  HOL_ADRESS: string;

  sourceClient: string;
  rawData: any;
}

const ItemDetailSchema = new Schema(
  {
    ASN_NO: String,
    ORDER_NO: String,
    CONTAINER_NO: String,
    QUANTITY: String,
    DESCRIPTION_OF_GOODS: String,
    NET_KG: String,
    GROSS_KG: String,
    PALLETS: String,
    CUSTOMER_PN: String,
  },
  { _id: false }
);

const InternalShipmentRawSchema = new Schema(
  {
    TITLE: String,
    INVOICE_NO: String,
    SHIPMENT_DATE: String,
    SHIPPING_MODE: String,
    SHIPPING_COMPANY: String,
    TRUCK_PLATE_NO: String,
    FLIGHT_NO: String,
    VESSEL_NAME: String,
    PORT_OF_LOADING: String,
    PORT_OF_DISCHARGE: String,
    PROMISED_ARR_DATE: String,
    SHIPPER: String,
    CONSIGNEE: String,
    PLACE_OF_DELIVERY: String,
    CUSTOMS_ATR: String,

    ITEM_DET: [ItemDetailSchema],

    TOTAL_QTY_PC: String,
    TOTAL_NET_KG: String,
    TOTAL_GROS_KG: String,
    TOTAL_PALLET: String,
    HS_CODE: String,
    INCOTERM: String,

    TOTAL_BASE_PALLET: String,
    TOTAL_TOP_FRAME: String,
    TOTAL_PLASTIC_SEPERATORS: String,

    TOTAL_W_BASE_PALLETS: String,
    TOTAL_W_TOP_FRAMES: String,
    TOTAL_W_PLASTIC_SEPERATORS: String,
    TOTAL_W_RETURNABLE: String,
    TOTAL_W_GROSS: String,

    VATID: String,
    FOOTER_PALLET_DIMENSION: String,
    EXPORT_NUMBER: String,
    CUSTOMS_POINT: String,

    CONTACT_NAME: String,
    CONTACT_PHONE: String,
    CONTACT_EMAIL: String,
    CONTACT_PERSON: String,

    HOL_WEB_ADRESS: String,
    HOL_ADRESS: String,

    sourceClient: {
      type: String,
      default: "MAXION",
    },

    rawData: {
      type: Schema.Types.Mixed,
      default: null,
    },
  },
  { timestamps: true }
);

export default mongoose.model<IInternalShipmentRaw>(
  "InternalShipmentRaw",
  InternalShipmentRawSchema
);