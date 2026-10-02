import ShipmentBooking from '../models/shipmentModel/ShipmentBooking';
import path from 'path';
import fs from 'fs';

interface FileUpload {
  id: string;
  docHash: string;
  docType: string;
  fileSize: number;
  originalName: string;
  uploadedBy: string;
  uploadedDate: Date;
  status: string;
  remarks: string;
  submittedStatus: boolean;
}

export class ShipmentBookingService {
  /**
   * Processes the uploaded shipment PDF and saves metadata in DB
   * @param filePath string - full path of saved PDF
   * @param fileData FileUpload - metadata from fileUploadService
   * @param session any - user session from Keycloak
   * @returns saved shipment document metadata
   */
  public async processShipmentPDF(filePath: string, fileData: FileUpload, session: any): Promise<any> {
    const username = session.getUsername();
    console.log("------------",username);

    // Optional: you can parse the file, validate contents, etc.
    // Here we simulate saving basic metadata into the ShipmentBooking model

    const shipmentRecord = new ShipmentBooking({
      tradeLane: 'NA',
      shipper: 'NA',
      bookingType: 'spot',
      forwarders: [],
      packlistPath: filePath,
      invoicePath: '',
      uploadedBy: username,
      createdAt: new Date(),
    });

    const saved = await shipmentRecord.save();

    return {
      msg: 'Shipment file processed and metadata saved',
      shipmentId: saved._id,
      filePath: saved.packlistPath,
    };
  }
}

export default new ShipmentBookingService();
