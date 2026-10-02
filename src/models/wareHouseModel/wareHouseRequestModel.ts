import { model, Schema } from 'mongoose';

const wareHouseLineSchema = new Schema(
  {
    wareHouseName: { type: String, trim: true },
    wareHouseId: { type: String, trim: true },

    commodityType: { type: String, trim: true },
    numberOfPackages: { type: Number },

    itemName: { type: String, trim: true },
    itemDescription: { type: String, trim: true },

    batchNumber: { type: String, trim: true },
    lotNumber: { type: String, trim: true },
    serialNumber: { type: String, trim: true },

    packageType: { type: String, trim: true },
    packageWeight: { type: String, trim: true },
    containerNumber: { type: String, trim: true },

    checkOutDeliveryDate: { type: Date },

    length: { type: Number },
    width: { type: Number },
    height: { type: Number },

    specialInstructions: { type: String, trim: true },
    hzgoods: { type: String, trim: true },
  },
  { _id: false }
);

const wareHouseRequestSchema = new Schema(
  {
    wareHouseBookingReferenceNumber: { type: String, trim: true },
    wareHouseName: { type: String, trim: true },
    wareHouseId: { type: String, trim: true },

    checkInDate: { type: Date },
    checkOutDate: { type: Date },

    purchaseOrderNumber: { type: String, trim: true },
    invoiceNumber: { type: String, trim: true, index: true },
    invoiceDate: { type: Date },

    forwarderBookingReferenceNumber: { type: String, trim: true },

    requestStatus: { 
      type: String,
      enum: ['Pending', 'Confirmed', 'Rejected'],
      default: 'Pending',
      index: true,
    },

    requestedBy: { type: String, trim: true, index: true },
    requestedByUser: { type: String, trim: true },
    approvedBy: { type: String, trim: true },
    // rejectedBy: { type: String, trim: true },
    // rejectionReason: { type: String, trim: true },
    shipmentReferance: { type: String, trim: true, index: true },

    checkOutDeliveryDate: { type: Date },

   
    lines: { type: [wareHouseLineSchema], default: [] },

    fileUploadId: { type: Schema.Types.ObjectId, ref: 'fileuploads' },
  },
  {
    timestamps: true,
    minimize: false,
    strict: true,
  }
);

const wareHouseRequestModel = model(
  'WareHouseRequestHeader',
  wareHouseRequestSchema,
  'wareHouseRequestHeader'
);

export default wareHouseRequestModel;
