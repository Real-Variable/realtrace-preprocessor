import xlsx from 'xlsx';
import fs from 'fs';
import {
  ExcelDataForShipmentRegistration,
  ExcelDataForAirShipmentRegistration,
  notify,
  ShipmentRegistration,
  linesightShipmentData,
} from '../interfaces/shipmentRegistration';
import shipementRegistrationssModel from '../models/shipmentRegistrations';
import cargoesCarriersModel from '../models/masterModels/cargoesCarriers.model';
import incotermModel from '../models/masterModels/incoterm.model';

class ShipmentRegistrationsService {
  constructor() { }

  //bulkUpload

  async previewOfShipmentRegistrations(
    uploadedFilePath: string,
    sessionUserName: string
  ): Promise<ShipmentRegistration[]> {

    try {

      if (!uploadedFilePath) {
        throw new Error("Uploaded file path is missing");
      }

      const fileBuffer = this.readExcelFileFromPath(uploadedFilePath);

      if (!fileBuffer) {
        throw new Error("Unable to read uploaded Excel file");
      }

      const result =
        await this.convertShipmentResgistrationExcelToJson(
          fileBuffer,
          sessionUserName
        );

      // Ensure always returning array
      if (!Array.isArray(result)) {
        return [];
      }

      return result;

    } catch (error: any) {

      console.error(
        "previewOfShipmentRegistrations Error:",
        error?.message || error
      );



      throw new Error(
        error?.message || "Failed to process shipment registration file"
      );
    }
  }

  async convertShipmentResgistrationExcelToJson(
    fileBuffer: Buffer,
    sessionUserName: string
  ): Promise<ShipmentRegistration[]> {

    try {

      if (!fileBuffer) {
        throw new Error("Invalid file buffer");
      }

      const workbook = xlsx.read(fileBuffer, { type: 'buffer' });

      if (!workbook.SheetNames?.length) {
        throw new Error("No sheets found in Excel file");
      }

      const sheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[sheetName];

      if (!sheet) {
        throw new Error("Sheet is empty or invalid");
      }

      const excelData: any[] = xlsx.utils.sheet_to_json(sheet, { defval: "" });

      if (!excelData?.length) {
        return [];
      }

      // ================= HEADER VALIDATION =================
      const requiredHeaders = [
        "Carrier Name",
        "Container Number",
        "MBL Number",
        "HBL Number",
        "Incoterms"
      ];

      const actualHeaders = Object.keys(excelData[0]).map(h => h.trim());

      const missingHeaders = requiredHeaders.filter(
        header => !actualHeaders.includes(header)
      );

      if (missingHeaders.length > 0) {
        throw new Error(
          `Missing required columns: ${missingHeaders.join(", ")}`
        );
      }
      // =====================================================

      const shipData: ShipmentRegistration[] = [];
      const uniqueShipmentSet = new Set<string>();

      for (let i = 0; i < excelData.length; i++) {

        const row = excelData[i];

        try {

          // Trim values
          Object.keys(row).forEach((key) => {
            if (typeof row[key] === 'string') {
              row[key] = row[key].trim();
            }
            if (typeof row[key] === 'number') {
              row[key] = String(row[key]);
            }
          });

          // 🔥 Map Excel to internal structure expected by your system
          const data: any = {

            // From Excel
            carrierName: row["Carrier Name"],
            containerNumber: row["Container Number"],
            mblNumber: row["MBL Number"],
            hblNumber: row["HBL Number"],
            incoTerms: row["Incoterms"],

            // Required for your existing shipment flow
            shipmentMode: "INTERMODAL_SHIPMENT",
            shipmentRegistrationType: "byContainer",

            // ✅ Take shipper from token
            shipperName: sessionUserName,

            // If consignee required by validation, keep same org
            consigneeName: sessionUserName,

            // Auto-generate invoice number safely
            invoiceNumber: `AUTO_INV_${Date.now()}_${i}`,

            createdBy: sessionUserName,
            notify: [],
            errorStatus: false,
            errorFieldName: null,
            error: null
          };

          // Keep your validation logic
          await this.shipmentValidations(data, uniqueShipmentSet);

          // Keep your existing mapping logic
          const shipmentData: ShipmentRegistration = this.mapData(data);

          if (!shipmentData) {
            throw new Error(`Row ${i + 2}: Unable to map shipment data`);
          }

          // ================= SAFE DATE FIX =================
          let actualETA: any = shipmentData?.actualETA || '';
          let formatDate = actualETA;

          if (
            actualETA &&
            actualETA !== 'NA' &&
            !isNaN(Number(actualETA))
          ) {
            const convertedDate = new Date(
              Date.UTC(0, 0, Number(actualETA) - 1)
            );
            formatDate = getDateInYYYYMMDD(convertedDate);
          }

          shipmentData['actualETA'] = formatDate || '';

          shipData.push(shipmentData);

        } catch (rowError: any) {
          throw new Error(rowError?.message || `Row ${i + 2}: Processing failed`);
        }
      }

      function getDateInYYYYMMDD(date: Date) {
        let month = (date.getMonth() + 1).toString();
        if (month.length === 1) month = '0' + month;

        let day = date.getDate().toString();
        if (day.length === 1) day = '0' + day;

        return `${date.getFullYear()}-${month}-${day}`;
      }

      return shipData;

    } catch (err: any) {

      console.error("convertShipmentResgistrationExcelToJson Error:", err);

      throw new Error(
        err?.message || "Failed to convert shipment registration Excel"
      );
    }
  }

  //    ExcelDateToJSDate(excelSerialDate) {
  //     // return (new Date(Math.round((date - 25569)*86400*1000))).toString();
  //     return (new Date(Date.UTC(0, 0, excelSerialDate - 1))).toString();

  //     // The Short Answer (for dates <= 1900-02-28)
  //     // new Date(Date.UTC(0, 0, excelSerialDate));
  //   }

  convertToObjects(names: Array<string>, emails: Array<string>): notify[] {
    try {
      if (names.length >= emails.length) {
        return names.map((name, idx) => ({
          identifier: name,
          email: emails[idx] || '',
        }));
      }
      return emails.map((email, idx) => ({
        identifier: names[idx] || '',
        email: email,
      }));
    } catch (err) {
      return err;
    }
  }

  isOceanShipment(
    shipment: ExcelDataForShipmentRegistration | ExcelDataForAirShipmentRegistration | linesightShipmentData,
  ): shipment is ExcelDataForShipmentRegistration | linesightShipmentData {
    return 'containerNumber' in shipment;
  }
  isAirShipment(shipment: ExcelDataForShipmentRegistration | ExcelDataForAirShipmentRegistration): shipment is ExcelDataForAirShipmentRegistration {
    return 'mawbNumber' in shipment;
  }

  async shipmentValidations(
    data: ExcelDataForShipmentRegistration | ExcelDataForAirShipmentRegistration | linesightShipmentData,
    uniqueShipmentSet: Set<string>,
  ): Promise<ExcelDataForShipmentRegistration | ExcelDataForAirShipmentRegistration | linesightShipmentData> {
    try {
      // ===========================
      // 🌊 OCEAN SHIPMENT
      // ===========================
      if (this.isOceanShipment(data)) {
        data.shipmentMode = 'INTERMODAL_SHIPMENT';

        // ✅ ONLY mandatory fields
        if (!data.containerNumber) {
          data.errorStatus = true;
          data.errorFieldName = 'containerNumber';
          data.error = 'containerNumber is mandatory';
          return data;
        }

        if (!data.mblNumber) {
          data.errorStatus = true;
          data.errorFieldName = 'mblNumber';
          data.error = 'mblNumber is mandatory';
          return data;
        }

        if (!data.carrierName) {
          data.errorStatus = true;
          data.errorFieldName = 'carrierName';
          data.error = 'carrierName is mandatory';
          return data;
        }

        // ✅ FIXED carrier validation (removed shipmentType filter)
        const carrierDetails = await cargoesCarriersModel.find({
          carrierName: data.carrierName,
        });

        if (carrierDetails.length === 0) {
          data.errorStatus = true;
          data.errorFieldName = 'carrierName';
          data.error = `carrierName: ${data.carrierName} is invalid`;
          return data;
        }

        // ✅ OPTIONAL incoterms validation
        const incoTerm = data.incoTerms?.trim();
        if (incoTerm) {
          const incotermDetails = await incotermModel.find({
            incotermName: incoTerm,
          });

          if (incotermDetails.length === 0) {
            data.errorStatus = true;
            data.errorFieldName = 'incoTerms';
            data.error = `incoTerms: ${incoTerm} is invalid`;
            return data;
          }
        }

        // ✅ container format validation
        if (!this.validateContainerName(data.containerNumber)) {
          data.errorStatus = true;
          data.errorFieldName = 'containerNumber';
          data.error = `containerNumber: ${data.containerNumber} should be 11–13 chars (4 letters + numbers)`;
          return data;
        }

        // ✅ OPTIONAL notify validation (safe)
        if (data.notifyToEmails?.length > 0) {
          for (const email of data.notifyToEmails) {
            if (!this.validateEmail(email)) {
              data.errorStatus = true;
              data.errorFieldName = 'notifyToEmails';
              data.error = `${email} is not a valid email`;
              return data;
            }
          }

          if (data.notifyToEmails.length !== (data.notifyToNames?.length || 0)) {
            data.errorStatus = true;
            data.errorFieldName = 'notifyToEmails, notifyToNames';
            data.error = `number of notifyToNames should match notifyToEmails`;
            return data;
          }
        }

        // ✅ UPDATED uniqueness (no invoiceNumber)
        if (!this.isUnique(uniqueShipmentSet, `${data.containerNumber}-${data.mblNumber}`)) {
          data.errorStatus = true;
          data.errorFieldName = 'duplicate record';
          data.error = `duplicate record`;
          return data;
        }

        // ✅ UPDATED DB check (no invoiceNumber)
        const result = await shipementRegistrationssModel.find({
          containerNumber: data.containerNumber,
          mblNumber: data.mblNumber,
          shipmentMode: 'Ocean',
          createdBy: data.createdBy,
        });

        console.log(
          `result:${JSON.stringify(result)}, query:${JSON.stringify({
            containerNumber: data.containerNumber,
            mblNumber: data.mblNumber,
            shipmentMode: 'Ocean',
            createdBy: data.createdBy,
          })}`,
        );

        if (result.length > 0) {
          data.errorStatus = true;
          data.errorFieldName = 'containerNumber,mblNumber';
          data.error = `containerNumber: ${data.containerNumber} and mblNumber:${data.mblNumber} already exist`;
        }

        return data;
      }

      // ===========================
      // ✈️ AIR SHIPMENT (unchanged except safety)
      // ===========================
      else if (this.isAirShipment(data)) {
        data.shipmentMode = 'AIR_SHIPMENT';

        const query = {
          IATA_MAWB: data.mawbNumber?.substring(0, 3),
          shipmentType: data.shipmentMode,
        };

        const mawbDetails = await cargoesCarriersModel.find(query);

        if (mawbDetails.length === 0) {
          data.errorStatus = true;
          data.errorFieldName = 'mawbNumber';
          data.error = `mawbNumber: ${data.mawbNumber} Airline not supported`;
          return data;
        }

        if (!this.validateMawb(data.mawbNumber)) {
          data.errorStatus = true;
          data.errorFieldName = 'mawbNumber';
          data.error = `mawbNumber: ${data.mawbNumber} should be 3–12 numeric digits`;
          return data;
        }

        if (data.notifyToEmails?.length > 0) {
          for (const email of data.notifyToEmails) {
            if (!this.validateEmail(email)) {
              data.errorStatus = true;
              data.errorFieldName = 'notifyToEmails';
              data.error = `${email} is not a valid email`;
              return data;
            }
          }

          if (data.notifyToEmails.length !== (data.notifyToNames?.length || 0)) {
            data.errorStatus = true;
            data.errorFieldName = 'notifyToEmails, notifyToNames';
            data.error = `number of notifyToNames should match notifyToEmails`;
            return data;
          }
        }

        if (!this.isUnique(uniqueShipmentSet, `${data.mawbNumber}-${data.invoiceNumber}`)) {
          data.errorStatus = true;
          data.errorFieldName = 'duplicate record';
          data.error = `duplicate record`;
          return data;
        }

        const result = await shipementRegistrationssModel.find({
          awbNumber: data.mawbNumber,
          invoiceNumber: data.invoiceNumber,
          shipmentMode: 'Air',
          createdBy: data.createdBy,
        });

        if (result.length > 0) {
          data.errorStatus = true;
          data.errorFieldName = 'mawbNumber,invoiceNumber';
          data.error = `mawbNumber: ${data.mawbNumber} and invoiceNumber:${data.invoiceNumber} already exist`;
        }

        return data;
      }

      return data;
    } catch (err) {
      return err;
    }
  }

  isUnique(uniqueSet: Set<string>, key: string): boolean {
    try {
      console.log(`uniqueSet:${Array.from(uniqueSet)}`);
      if (uniqueSet.has(key)) {

        return false;
      }
      uniqueSet.add(key);
      return true;
    } catch (err) {
      return err;
    }
  }

  mapData(data: ExcelDataForAirShipmentRegistration | ExcelDataForShipmentRegistration): ShipmentRegistration {
    try {
      if (this.isOceanShipment(data)) {
        const shipmentData: ShipmentRegistration = {
          shipmentRegistrationType: 'byContainer',
          carrierName: data.carrierName,
          containerNumber: data.containerNumber,
          shipmentReferenceNo: data.shipmentReference,
          invoiceNumber: data.invoiceNumber,
          mode: '',
          awbNumber: '',
          flightNumber: '',
          hawbNumber: '',
          mblNumber: data.mblNumber,
          bookingNumber: data.bookingNumber,
          shipmentMode: 'INTERMODAL_SHIPMENT',
          hblNumber: data.hblNumber,
          incoTerms: data.incoTerms,
          shipperName: data.shipperName,
          consigneeName: data.consigneeName,
          actualETA: "",
          totalPack: data.totalPackage,
          packUOM: data.packageUOM,
          totalWeight: data.totalWeight,
          weightUOM: data.weightUom,
          totalVolume: data.totalVolume,
          volumeUOM: data.volumeUom,
          vesselImo: '',
          vesselMmsi: '',
          portOfOrigin: '',
          portOfDestination: '',
          identifier: '',

          email: '',
          notify: data.notify,
          errorStatus: data.errorStatus,
          errorFieldName: data.errorFieldName,
          error: data.error,
          shipmentType: data.shipmentType,
          itemName: data.itemName,
          itemQuantity: data.quantity,
          UOM: data.uom,
        };
        console.log(shipmentData, 'datainshipmentdata');
        return shipmentData;
      }
      if (this.isAirShipment(data)) {
        const shipmentData: ShipmentRegistration = {
          shipmentRegistrationType: 'byAwb',
          carrierName: '',
          containerNumber: '',
          shipmentReferenceNo: '',
          invoiceNumber: data.invoiceNumber,
          mode: '',
          awbNumber: data.mawbNumber,
          flightNumber: '',
          hawbNumber: '',
          mblNumber: '',
          bookingNumber: '',
          shipmentMode: 'AIR_SHIPMENT',
          hblNumber: '',
          incoTerms: '',
          shipperName: data.shipperName,
          consigneeName: data.consigneeName,
          actualETA: '',
          totalPack: '',
          packUOM: '',
          totalWeight: '',
          weightUOM: '',
          totalVolume: '',
          volumeUOM: '',
          vesselImo: '',
          vesselMmsi: '',
          portOfOrigin: '',
          portOfDestination: '',
          identifier: '',
          email: '',
          notify: data.notify,
          errorStatus: data.errorStatus,
          errorFieldName: data.errorFieldName,
          error: data.error,
          shipmentType: '',
          itemName: '',
          itemQuantity: '',
          UOM: '',
        };
        return shipmentData;
      }
    } catch (err) {
      return err;
    }
  }
  linesightMapData(data: linesightShipmentData, userName: string): linesightShipmentData {
    try {
      if (this.isOceanShipment(data)) {
        const shipmentData: linesightShipmentData = {
          shipmentRegistrationType: 'byContainer',
          carrierName: data.carrierName,
          containerNumber: data.containerNumber,
          invoiceNumber: data.invoiceNumber,
          mblNumber: data.mblNumber,
          shipmentMode: 'INTERMODAL_SHIPMENT',
          incoTerms: data.incoTerms,
          shipperName: data.shipperName,
          consigneeName: data.consigneeName,
          errorStatus: data.errorStatus,
          errorFieldName: data.errorFieldName,
          error: data.error,
          createdBy: userName,
          notifyToNames: data.notifyToNames,
          notifyToEmails: data.notifyToEmails,
        };
        return shipmentData;
      }
    } catch (err) {
      return err;
    }
  }
  readExcelFileFromPath(filePath: string): Buffer {
    try {
      return fs.readFileSync(filePath);
    } catch (error) {
      console.error(error);
      throw new Error('Error reading Excel file from path.');
    }
  }

  validateContainerName(containerNumber: string): boolean {
    try {
      // containerNumber name should be between 11 and 13 characters
      // The first four characters should be alphabetic, and the rest should be numeric
      const regex = /^[A-Za-z]{4}\d{7,9}$/;
      return regex.test(containerNumber);
    } catch (err) {
      return err;
    }
  }

  validateMawb(mawbNumber: string): boolean {
    try {
      const regex = /^\d{3,12}$/; //should be between 3 to 12 digits
      return regex.test(mawbNumber);
    } catch (err) {
      return err;
    }
  }
  validateEmail(email: string): boolean {
    try {
      // email validation regex
      const emailRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/;
      return emailRegex.test(email);
    } catch (err) {
      return err;
    }
  }
}

export default ShipmentRegistrationsService;
