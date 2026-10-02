import { HttpException } from '../exceptions/HttpException';
import { FileUpload } from '../interfaces/fileuploads.interface';
import { isEmpty } from '../utils/util';
import xlsx from 'xlsx';
import { validate } from 'class-validator';
import partyMasterModel from '../models/partyMasterModel';

import WareHouseConfirmationValidation from '../validations/wareHouseConfirmationValidations';

class wareHouseConfirmationService {
  public partyMasterModel = partyMasterModel;
  public wareHouseConfirmationValidation = new WareHouseConfirmationValidation();

  public wareHouseConfirmation = async (path: any, fileUpload: any, session: any) => {
    const uploadPath = path;
    const fileData = fileUpload;
    const sessionData = session;
    const userName = sessionData.getUsername();

    try {
      const file = xlsx.readFile(uploadPath, { type: 'binary', cellDates: true });
      const sheetNames = file.SheetNames;
      sheetNames.length = 1;
      const totalSheets = sheetNames.length;
      const parsedData: any = [];
      for (let i = 0; i < totalSheets; i++) {
        const tempData = xlsx.utils.sheet_to_json(file.Sheets[sheetNames[i]]);
        parsedData.push(...tempData);
      }
      // console.log('parsedData here', parsedData);
      const FormatedJson = [];
      let found = false;
      for (let i = 0; i < parsedData.length; i++) {
        let index: any;
        for (let k = 0; k < FormatedJson.length; k++) {
          if (FormatedJson[k]['invoiceNumber'] === parsedData[i]['Invoice #']) {
            index = k;
          }
        }
        let foundKeyValue: any;
        for (const key in FormatedJson[index]) {
          if (key === 'invoiceNumber') {
            foundKeyValue = FormatedJson[index][key];
          }
        }
        if (foundKeyValue !== parsedData[i]['Invoice #']) {
          for (let j = 0; j < parsedData.length; j++) {
            if (!found) {
              if (parsedData[i]['Invoice #'] === parsedData[j]['Invoice #']) {
                const tempObj = {
                  wareHouseBookingReferenceNumber: parsedData[i]['WH Booking Ref #'] ? parsedData[i]['WH Booking Ref #'] : '',
                  checkInDate: parsedData[i]['Check In Date'] ? new Date(parsedData[i]['Check In Date']).toISOString().slice(0, 10) : '',
                  checkOutDate: parsedData[i]['Check Out Date'] ? new Date(parsedData[i]['Check Out Date']).toISOString().slice(0, 10) : '',
                  purchaseOrderNumber: parsedData[i]['Order #'] ? parsedData[i]['Order #'] : '',
                  invoiceNumber: parsedData[i]['Invoice #'] ? parsedData[i]['Invoice #'] : '',
                  invoiceDate: parsedData[i]['Invoice Date'] ? new Date(parsedData[i]['Invoice Date']).toISOString().slice(0, 10) : '',
                  forwarderBookingReferenceNumber: parsedData[i]['Forwarder Booking Ref #'] ? parsedData[i]['Forwarder Booking Ref #'] : '',
                  lines: [
                    {
                      wareHouseName: parsedData[i]['WH Name'] ? parsedData[i]['WH Name'] : '',
                      wareHouseId: parsedData[i]['WH ID'] ? parsedData[i]['WH ID'] : '',
                      containerNumber: parsedData[i]['Container Number'] ? parsedData[i]['Container Number'] : '',
                      commodityType: parsedData[i]['Commodity Type'] ? parsedData[i]['Commodity Type'] : '',
                      numberOfPackages: parsedData[i]['# of Packages'] ? parsedData[i]['# of Packages'] : '',
                      itemName: parsedData[i]['Item Name'] ? parsedData[i]['Item Name'] : '',
                      itemDescription: parsedData[i]['Item Description'] ? parsedData[i]['Item Description'] : '',
                      batchNumber: parsedData[i]['Batch #'] ? parsedData[i]['Batch #'] : '',
                      lotNumber: parsedData[i]['LOT #'] ? parsedData[i]['LOT #'] : '',
                      serialNumber: parsedData[i]['Serial #'] ? parsedData[i]['Serial #'] : '',
                      packageType: parsedData[i]['Package Type'] ? parsedData[i]['Package Type'] : '',
                      packageWeight: parsedData[i]['Package Weight'] ? parsedData[i]['Package Weight'] : '',
                      length: parsedData[i]['Length'] ? parsedData[i]['Length'] : '',
                      width: parsedData[i]['Width'] ? parsedData[i]['Width'] : '',
                      height: parsedData[i]['Height'] ? parsedData[i]['Height'] : '',
                      specialInstructions: parsedData[i]['Special Instructions'] ? parsedData[i]['Special Instructions'] : '',
                      hzgoods: parsedData[i]['HZ Goods'] ? parsedData[i]['HZ Goods'] : '',
                      status: parsedData[i]['Status'] ? parsedData[i]['Status'] : '',
                    },
                  ],
                };
                FormatedJson.push(tempObj);
                found = true;
              }
            }

            if (parsedData.length == j + 1) {
              found = false;
            }
          }
        } else {
          const tempObj2 = {
            wareHouseName: parsedData[i]['WH Name'] ? parsedData[i]['WH Name'] : '',
            wareHouseId: parsedData[i]['WH ID'] ? parsedData[i]['WH ID'] : '',
            commodityType: parsedData[i]['Commodity Type'] ? parsedData[i]['Commodity Type'] : '',
            numberOfPackages: parsedData[i]['# of Packages'] ? parsedData[i]['# of Packages'] : '',
            itemName: parsedData[i]['Item Name'] ? parsedData[i]['Item Name'] : '',
            itemDescription: parsedData[i]['Item Description'] ? parsedData[i]['Item Description'] : '',
            batchNumber: parsedData[i]['Batch #'] ? parsedData[i]['Batch #'] : '',
            lotNumber: parsedData[i]['LOT #'] ? parsedData[i]['LOT #'] : '',
            serialNumber: parsedData[i]['Serial #'] ? parsedData[i]['Serial #'] : '',
            packageType: parsedData[i]['Package Type'] ? parsedData[i]['Package Type'] : '',
            packageWeight: parsedData[i]['Package Weight'] ? parsedData[i]['Package Weight'] : '',
            length: parsedData[i]['Length'] ? parsedData[i]['Length'] : '',
            width: parsedData[i]['Width'] ? parsedData[i]['Width'] : '',
            height: parsedData[i]['Height'] ? parsedData[i]['Height'] : '',
            specialInstructions: parsedData[i]['Special Instructions'] ? parsedData[i]['Special Instructions'] : '',
            hzgoods: parsedData[i]['HZ Goods'] ? parsedData[i]['HZ Goods'] : '',
            status: parsedData[i]['Status'] ? parsedData[i]['Status'] : '',
          };
          FormatedJson[index]['lines'].push(tempObj2);
        }
      }
      const checkErrors = FormatedJson.map(async (obj: any) => {
        const valid: any = await this.wareHouseConfirmationValidation.wareHouseConfirmationValidation(obj, session);
        if (!valid.status) {
          //checking for header validations first then line validations
          const linesCheck = obj.lines.map(async (item: any) => {
            const linesValid: any = await this.wareHouseConfirmationValidation.wareHouseConfirmationLinesValidation(item);

            if (!linesValid.status) {
              (item['preCheckValidationMessage'] = linesValid['errorData']), (item['preCheckValidationStatus'] = false);
              obj['preCheckValidationStatus'] = false;
            } else {
              (item['preCheckValidationMessage'] = linesValid['errorData']), (item['preCheckValidationStatus'] = true);
            }
            return item;
          });
          const onlyLinesData = await Promise.all(linesCheck);
          (obj['preCheckValidationMessage'] = valid['errorData']), (obj['preCheckValidationStatus'] = false);
        } else {
          //if no errors update all lines validation status to true
          const linesCheck = obj.lines.map(async (item: any) => {
            (item['preCheckValidationMessage'] = ['Valid']), (item['preCheckValidationStatus'] = true);
            return item;
          });
          (obj['preCheckValidationMessage'] = valid['errorData']), (obj['preCheckValidationStatus'] = true);
        }
        return obj;
      });
      const finalData = await Promise.all(checkErrors);
      return { finalData: finalData, file: fileData };
    } catch (err) {
      console.log(err);
      throw new HttpException(500, err.message);
    }
  };

  public wareHouseConfirmationSubmit = async (validateData: any, fileData: any, session: any) => {
    const data = validateData;
    const file = fileData;
    const sessionData = session;
    console.log('data', data);
    try {
      const check = data.map(async (obj: any) => {
        //if any validations needs to be done, here it comes
        //await validation
        return obj;
      });
      const finalData: any = await Promise.all(check);
      return finalData;
    } catch (err) {
      console.log(err);
      throw new HttpException(500, err.message);
    }
  };
}

export default wareHouseConfirmationService;
