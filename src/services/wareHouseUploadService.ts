import { Request, Response } from 'express';
import { HttpException } from '../exceptions/HttpException';
import xlsx from 'xlsx';
import partyMasterModel from '../models/partyMasterModel';
import WareHouseUploadValidation from '../validations/wareHouseUploadValidations';
import carrierBookingsModel from '../models/carrierBookingsModel/carrierBookingsModel';
import wareHouseRequestModel from '../models/wareHouseModel/wareHouseRequestModel';
import { SecurityContext } from '../security/SecurityContext';
import fileManagerModel from '../models/fileuploads.model';

class WareHouseUploadService {
  public partyMasterModel = partyMasterModel;
  public wareHouseUploadValidation = new WareHouseUploadValidation();
  public securityContext = new SecurityContext();
  public carrierBookingsModel = carrierBookingsModel;

  private getValue(row: any, keys: string[]) {
    for (const key of keys) {
      if (row[key] !== undefined && row[key] !== null && row[key] !== '') {
        return row[key];
      }
    }
    return '';
  }

  public wareHouseUpload = async (path: any, fileUpload: any, session: any) => {
    try {
      const file = xlsx.readFile(path, { type: 'binary', cellDates: true });
      const sheet = file.Sheets[file.SheetNames[0]];
      const parsedData: any[] = xlsx.utils.sheet_to_json(sheet);

      const groupedData: Record<string, any> = {};


      for (const row of parsedData) {

        const invoiceNumber = this.getValue(row, ['Invoice #']);
        if (!invoiceNumber) continue;

        if (!groupedData[invoiceNumber]) {
          groupedData[invoiceNumber] = {
            wareHouseBookingReferenceNumber: this.getValue(row, ['WH Booking Ref #', 'WH Booking Ref']),
            containerNumber: this.getValue(row, ['Container Number']),
            checkInDate: this.getValue(row, ['Check In Date']),
            checkOutDate: this.getValue(row, ['Check Out Date']),
            purchaseOrderNumber: this.getValue(row, ['Order #']),
            invoiceNumber,
            invoiceDate: this.getValue(row, ['Invoice Date']),
            forwarderBookingReferenceNumber: this.getValue(row, ['Forwarder Booking Ref #', 'Forward Booking Ref']),
            lines: []
          };
        }

        groupedData[invoiceNumber].lines.push({
          wareHouseName: this.getValue(row, ['WH Name', 'Warehouse Name']),
          containerNumber: this.getValue(row, ['Container Number']),
          wareHouseId: this.getValue(row, ['WH ID', 'Warehouse ID']),
          commodityType: this.getValue(row, ['Commodity Type']),
          numberOfPackages: this.getValue(row, ['# of Packages', '# of Packa']),
          itemName: this.getValue(row, ['Item Name']),
          itemDescription: this.getValue(row, ['Item Description']),
          batchNumber: this.getValue(row, ['Batch #']),
          lotNumber: this.getValue(row, ['LOT #']),
          serialNumber: this.getValue(row, ['Serial #']),
          packageType: this.getValue(row, ['Package Type']),
          packageWeight: this.getValue(row, ['Package Weight']),
          length: this.getValue(row, ['Length']),
          width: this.getValue(row, ['Width']),
          height: this.getValue(row, ['Height']),
          specialInstructions: this.getValue(row, ['Special Instructions', 'Special Ins']),
          hzgoods: this.getValue(row, ['HZ Goods'])
        });
      }

      const FormatedJson = Object.values(groupedData);


      const checkErrors = FormatedJson.map(async (obj: any) => {

        const valid: any =
          await this.wareHouseUploadValidation.wareHouseUploadValidation(obj, session);

        if (!valid || valid.status !== true) {

          const linesCheck = obj.lines.map(async (item: any) => {
            const linesValid: any =
              await this.wareHouseUploadValidation.wareHouseUploadLinesValidation(item);

            item.preCheckValidationStatus = linesValid?.status === true;
            item.preCheckValidationMessage = linesValid?.errorData || [];
            return item;
          });

          await Promise.all(linesCheck);

          obj.preCheckValidationStatus = false;
          obj.preCheckValidationMessage = valid?.errorData || [];

        } else {

          obj.lines.forEach((l: any) => {
            l.preCheckValidationStatus = true;
            l.preCheckValidationMessage = ['Valid'];
          });

          obj.preCheckValidationStatus = true;
          obj.preCheckValidationMessage = [];
        }

        return obj;
      });

      const finalData = await Promise.all(checkErrors);

      return { finalData, file: fileUpload };

    } catch (err: any) {
      throw new HttpException(500, err.message);
    }
  };



  public wareHouseUploadSubmit = async (
    data: any[],
    fileData: any,
    session: any,
    shipmentReference: any
  ) => {

    const requestedBy =
      session?.name ||
      session?.getFullName?.() ||
      session?.preferred_username ||
      session?.getUsername?.() ||
      '';

    const requestedByUser =
      session?.getOrganizationId?.() ||
      '';

    const fileUploadId = fileData?._id;
    if (!fileUploadId) {
      throw new Error('fileUploadId missing from fileData');
    }

    const parseDate = (value: any) => {
      if (!value) return null;
      const d = new Date(value);
      return isNaN(d.getTime()) ? null : d;
    };

    const savePromises = data.map(async (obj: any) => {

      if (obj.preCheckValidationStatus !== true) {
        return { skipped: true, invoiceNumber: obj.invoiceNumber };
      }

      const requestStatus = obj.requestStatus || 'Pending';

      const payload: any = {
        shipmentReferance: shipmentReference,
        wareHouseBookingReferenceNumber: obj.wareHouseBookingReferenceNumber,

        wareHouseName: obj.lines?.[0]?.wareHouseName || '',
        wareHouseId: obj.lines?.[0]?.wareHouseId || '',
        containerNumber: obj.containerNumber,

        checkInDate: parseDate(obj.checkInDate),
        checkOutDate: parseDate(obj.checkOutDate),
        invoiceDate: parseDate(obj.invoiceDate),

        purchaseOrderNumber: obj.purchaseOrderNumber,
        invoiceNumber: obj.invoiceNumber,

        forwarderBookingReferenceNumber: obj.forwarderBookingReferenceNumber,
        requestStatus,

        requestedBy,
        requestedByUser,
        fileUploadId,

        lines: (obj.lines || []).map((l: any) => ({
          wareHouseName: l.wareHouseName,
          wareHouseId: l.wareHouseId,
          commodityType: l.commodityType,
          numberOfPackages: l.numberOfPackages,
          itemName: l.itemName,
          itemDescription: l.itemDescription,
          batchNumber: l.batchNumber,
          lotNumber: l.lotNumber,
          serialNumber: l.serialNumber,
          packageType: l.packageType,
          packageWeight: l.packageWeight,
          length: l.length,
          width: l.width,
          height: l.height,
          specialInstructions: l.specialInstructions,
          hzgoods: l.hzgoods,
        })),
      };

      if (requestStatus === 'Confirmed') {
        payload.approvedBy = requestedBy;
      }

      if (requestStatus === 'Rejected') {
        payload.rejectedBy = requestedBy;
        payload.rejectionReason = obj.rejectionReason || 'Validation failed';
      }

      return wareHouseRequestModel.create(payload);
    });

    const results = await Promise.all(savePromises);

    await fileManagerModel.updateOne(
      { _id: fileUploadId },
      { $set: { submittedStatus: true } }
    );

    return results;
  };




}

export default WareHouseUploadService;
