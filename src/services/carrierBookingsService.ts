import { HttpException } from '../exceptions/HttpException';
import { FileUpload } from '../interfaces/fileuploads.interface';
import { isEmpty } from '../utils/util';
import xlsx from 'xlsx';
import { validate } from 'class-validator';
import partyMasterModel from '../models/partyMasterModel';
import CarrierBookingsValidation from '../validations/carrierBookingsValidations';

class CarrierBookingsService {
  public partyMasterModel = partyMasterModel;
  public carrierBookingsValidation = new CarrierBookingsValidation();

  public carrierBookings = async (path: any, fileUpload: any, session: any) => {
    const uploadPath = path;
    const fileData = fileUpload;
    const sessionData: any = session;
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

      const formatedJson: any = [];
      let found = false;
      for (let i = 0; i < parsedData.length; i++) {
        let index: any;
        for (let k = 0; k < formatedJson.length; k++) {
          if (formatedJson[k]['invoiceNumber'] === parsedData[i]['Invoice #'].toString() && formatedJson[k]['bookingReference'] === parsedData[i]['Booking Ref #'].toString() && formatedJson[k]['carrierReference'] === parsedData[i]['Carrier Ref #'].toString()) {
            index = k;
          }
        }
        let foundKeyValue: any;
        for (const key in formatedJson[index]) {
          if (key === 'invoiceNumber') {
            foundKeyValue = formatedJson[index][key];
          }
          if (key === 'bookingReference') {
            foundKeyValue = formatedJson[index][key];
          }
          if (key === 'carrierReference') {
            foundKeyValue = formatedJson[index][key];
          }
        }
        if (foundKeyValue !== parsedData[i]['Invoice #'] && foundKeyValue !== parsedData[i]['Booking Ref #'] && foundKeyValue !== parsedData[i]['Carrier Ref #']) {
          for (let j = 0; j < parsedData.length; j++) {
            if (!found) {
              if ((parsedData[i]['Invoice #'] === parsedData[j]['Invoice #']) && (parsedData[i]['Booking Ref #'] === parsedData[j]['Booking Ref #']) && (parsedData[i]['Carrier Ref #'] === parsedData[j]['Carrier Ref #'])) {
                const tempObj = {
                  carrierReference: parsedData[i]['Carrier Ref #'] ? parsedData[i]['Carrier Ref #'] : '',
                  carrierId: parsedData[i]['Carrier ID'] ? parsedData[i]['Carrier ID'] : '',
                  carrierName: parsedData[i]['Carrier Name'] ? parsedData[i]['Carrier Name'] : '',
                  invoiceNumber: parsedData[i]['Invoice #'] ? parsedData[i]['Invoice #'] : '',
                  bookingReference: parsedData[i]['Booking Ref #'] ? parsedData[i]['Booking Ref #'] : '',
                  pickupLocation: parsedData[i]['Pick Up Location'] ? parsedData[i]['Pick Up Location'] : '',
                  pickupCountry: parsedData[i]['Pick Up Country'] ? parsedData[i]['Pick Up Country'] : '',
                  pickupZipCode: parsedData[i]['Pick Up ZIP Code'] ? parsedData[i]['Pick Up ZIP Code'].toString() : '',
                  pickupDate: parsedData[i]['Pick Up Date'] ? new Date(parsedData[i]['Pick Up Date']).toISOString().slice(0, 10) : '',
                  readyBytime: parsedData[i]['Ready By Time'] ? new Date(parsedData[i]['Ready By Time']).toLocaleTimeString('it-IT') : '',
                  dropoffLocation: parsedData[i]['Drop Off Location'] ? parsedData[i]['Drop Off Location'] : '',
                  dropoffCountry: parsedData[i]['Drop Off Country'] ? parsedData[i]['Drop Off Country'] : '',
                  dropoffZipCode: parsedData[i]['Drop Off ZIP Code'] ? parsedData[i]['Drop Off ZIP Code'].toString() : '',
                  consigneeEamilAddress: parsedData[i]['Consignee Mail'] ? parsedData[i]['Consignee Mail'] : '',
                  consingneeContactNumber: parsedData[i]['Consignee Mobile#'] ? parsedData[i]['Consignee Mobile#'].toString() : '',
                  incoTerms: parsedData[i]['Inco Terms'] ? parsedData[i]['Inco Terms'] : '',
                  hblNumber: parsedData[i]['HBL#'] ? parsedData[i]['HBL#'] : '',
                  hawbNumber: parsedData[i]['HAWB#'] ? parsedData[i]['HAWB#'] : '',
                  modeOfShipment: parsedData[i]['Mode Of Shipment'] ? parsedData[i]['Mode Of Shipment'] : '',
                  lines: [
                    {
                      commodityType: parsedData[i]['Commodity Type'] ? parsedData[i]['Commodity Type'] : '',
                      hscode: parsedData[i]['HS Code'] ? parsedData[i]['HS Code'].toString() : '',
                      hscodeDescription: parsedData[i]['HS Code Description'] ? parsedData[i]['HS Code Description'] : '',
                      numberofPackages: parsedData[i]['# of Packages'] ? parsedData[i]['# of Packages'] : '',
                      type: parsedData[i]['Package Type'] ? parsedData[i]['Package Type'] : '',
                      weight: parsedData[i]['Package Weight'] ? parsedData[i]['Package Weight'] : '',
                      length: parsedData[i]['Length'] ? parsedData[i]['Length'] : '',
                      height: parsedData[i]['Height'] ? parsedData[i]['Height'] : '',
                      width: parsedData[i]['Width'] ? parsedData[i]['Width'] : '',
                      specialInstructions: parsedData[i]['Special Instructions'] ? parsedData[i]['Special Instructions'] : '',
                      hazardousGoods: parsedData[i]['HZ Goods'] ? parsedData[i]['HZ Goods'] : '',
                      hblNumber: parsedData[i]['HBL#'] ? parsedData[i]['HBL#'] : '',
                      hawbNumber: parsedData[i]['HAWB#'] ? parsedData[i]['HAWB#'] : '',
                      modeOfShipment: parsedData[i]['Mode Of Shipment'] ? parsedData[i]['Mode Of Shipment'] : '',
                    }
                  ]
                };
                formatedJson.push(tempObj);
                found = true;
              }
            }

            if (parsedData.length == j + 1) {
              found = false;
            }
          }
        } else {
          const tempObj2 = {
            commodityType: parsedData[i]['Commodity Type'] ? parsedData[i]['Commodity Type'] : '',
            hscode: parsedData[i]['HS Code'] ? parsedData[i]['HS Code'].toString() : '',
            hscodeDescription: parsedData[i]['HS Code Description'] ? parsedData[i]['HS Code Description'] : '',
            numberofPackages: parsedData[i]['# of Packages'] ? parsedData[i]['# of Packages'] : '',
            type: parsedData[i]['Package Type'] ? parsedData[i]['Package Type'] : '',
            weight: parsedData[i]['Package Weight'] ? parsedData[i]['Package Weight'] : '',
            length: parsedData[i]['Length'] ? parsedData[i]['Length'] : '',
            height: parsedData[i]['Height'] ? parsedData[i]['Height'] : '',
            width: parsedData[i]['Width'] ? parsedData[i]['Width'] : '',
            specialInstructions: parsedData[i]['Special Instructions'] ? parsedData[i]['Special Instructions'] : '',
            hazardousGoods: parsedData[i]['HZ Goods'] ? parsedData[i]['HZ Goods'] : '',
            hblNumber: parsedData[i]['HBL#'] ? parsedData[i]['HBL#'] : '',
            hawbNumber: parsedData[i]['HAWB#'] ? parsedData[i]['HAWB#'] : '',
            modeOfShipment: parsedData[i]['Mode Of Shipment'] ? parsedData[i]['Mode Of Shipment'] : '',
          };
          formatedJson[index]['lines'].push(tempObj2);
        }
      }
      // console.log('formatedJson', formatedJson);
      const checkErrors = formatedJson.map(async (obj: any) => {
        const valid: any = await this.carrierBookingsValidation.carrierBookingsValidation(obj, session);
        if (!valid.status) {
          //checking for header validations first then line validations
          const linesCheck = obj.lines.map(async (item: any) => {
            const linesValid: any = await this.carrierBookingsValidation.carrierBookingsLinesValidation(item);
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

  public carrierBookingsSubmit = async (validateData: any, fileData: any, session: any) => {
    const data = validateData;
    const file = fileData;
    const sessionData = session;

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

export default CarrierBookingsService;
