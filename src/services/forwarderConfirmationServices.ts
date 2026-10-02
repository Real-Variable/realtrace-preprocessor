import { HttpException } from '../exceptions/HttpException';
import { FileUpload } from '../interfaces/fileuploads.interface';
import { isEmpty } from '../utils/util';
import xlsx from 'xlsx';
import { validate } from 'class-validator';
import ForwarderConfirmationValidation from '../validations/forwarderConfirmationValidations';
import partyMasterModel from '../models/partyMasterModel';
import bookingRequestModel from '../models/bookingRequestsModel/bookingRequestsModel';

class ForwarderConfirmationService {
  public partyMasterModel = partyMasterModel;
  public bookingRequestModel = bookingRequestModel;
  public forwarderConfirmationValidation = new ForwarderConfirmationValidation();

  public forwarderConfirmation = async (path: any, fileUpload: any, session: any) => {
    const uploadPath = path;
    const fileData = fileUpload;
    const sessionData = session;
    const userName = sessionData.getUsername();

    try {
      const errorArray: any = [];
      const file = xlsx.readFile(uploadPath, { type: 'binary', cellDates: true });
      const sheetNames = file.SheetNames;
      sheetNames.length = 1;
      const totalSheets = sheetNames.length;
      const xlsxData: any = [];
      for (let i = 0; i < totalSheets; i++) {
        const tempData = xlsx.utils.sheet_to_json(file.Sheets[sheetNames[i]]);
        xlsxData.push(...tempData);
      }
      // console.log('xlsxData', xlsxData);
      const docRef = xlsxData.map(async (element: any) => {
        const docRefDetails: any = await bookingRequestModel.findOne({
          invoiceNumber: element['Invoice #'],
          forwarderBookingReference: element['Booking Ref #'],
        });

        if (docRefDetails) {
          element.docReference = docRefDetails['docReference'];
        } else {
          element.docReference = '';
        }
        return element;
      });
      const parsedData = await Promise.all(docRef);

      for (const element of parsedData) {
        if (!element.docReference) {
          errorArray.push(`${element['Invoice #']} and ${element['Booking Ref #']} combination is not found`);
        }
      }

      const formatedJson: any = [];
      let found = false;
      for (let i = 0; i < parsedData.length; i++) {
        let index: any;
        for (let k = 0; k < formatedJson.length; k++) {
          if (formatedJson[k]['invoiceNumber'] === parsedData[i]['Invoice #']) {
            index = k;
          }
        }
        let foundKeyValue: any;
        for (const key in formatedJson[index]) {
          if (key === 'invoiceNumber') {
            foundKeyValue = formatedJson[index][key];
          }
        }
        if (foundKeyValue !== parsedData[i]['Invoice #']) {
          for (let j = 0; j < parsedData.length; j++) {
            if (!found) {
              if (parsedData[i]['Invoice #'] === parsedData[j]['Invoice #']) {
                const tempObj = {
                  docReference: parsedData[i]['docReference'],
                  bookingrequestNumber: parsedData[i]['Booking Ref #'] ? parsedData[i]['Booking Ref #'] : '',
                  shipperId: parsedData[i]['Shipper ID'] ? parsedData[i]['Shipper ID'] : '',
                  ShipperName: parsedData[i]['Shipper Name'] ? parsedData[i]['Shipper Name'] : '',
                  invoiceNumber: parsedData[i]['Invoice #'] ? parsedData[i]['Invoice #'] : '',
                  lines: [
                    {
                      hscode: parsedData[i]['HS Code'] ? parsedData[i]['HS Code'].toString() : '',
                      hsCodeDescription: parsedData[i]['HS Code Description'] ? parsedData[i]['HS Code Description'] : '',
                      commodityType: parsedData[i]['Commodity Type'] ? parsedData[i]['Commodity Type'] : '',
                      numberOfPackages: parsedData[i]['# of Packages'] ? parsedData[i]['# of Packages'] : '',
                      packageType: parsedData[i]['Package Type'] ? parsedData[i]['Package Type'] : '',
                      packageWeight: parsedData[i]['Package Weight'] ? parsedData[i]['Package Weight'] : '',
                      packageLength: parsedData[i]['Length'] ? parsedData[i]['Length'] : '',
                      packageWidth: parsedData[i]['Width'] ? parsedData[i]['Width'] : '',
                      packageHeight: parsedData[i]['Height'] ? parsedData[i]['Height'] : '',
                      packageSpecialInstructions: parsedData[i]['Special Instructions'] ? parsedData[i]['Special Instructions'] : '',
                      hzGoods: parsedData[i]['HZ Goods'] ? parsedData[i]['HZ Goods'] : '',
                      docReference: parsedData[i]['docReference'] ? parsedData[i]['docReference'] : '',
                      rejectedReason: 'NO', //currently sending NO - need to check in future
                      status: parsedData[i]['Status'] ? parsedData[i]['Status'] : '',
                      modeOfShipment: parsedData[i]['Mode Of Shipment'] ? parsedData[i]['Mode Of Shipment'] : '',
                      hblNumber: parsedData[i]['HBL#'] ? parsedData[i]['HBL#'] : '',
                      hawbNumber: parsedData[i]['HAWB#'] ? parsedData[i]['HAWB#'] : ''
                    },
                  ],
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
            hscode: parsedData[i]['HS Code'] ? parsedData[i]['HS Code'].toString() : '',
            hsCodeDescription: parsedData[i]['HS Code Description'] ? parsedData[i]['HS Code Description'] : '',
            commodityType: parsedData[i]['Commodity Type'] ? parsedData[i]['Commodity Type'] : '',
            numberOfPackages: parsedData[i]['# of Packages'] ? parsedData[i]['# of Packages'] : '',
            packageType: parsedData[i]['Package Type'] ? parsedData[i]['Package Type'] : '',
            packageWeight: parsedData[i]['Package Weight'] ? parsedData[i]['Package Weight'] : '',
            packageLength: parsedData[i]['Length'] ? parsedData[i]['Length'] : '',
            packageWidth: parsedData[i]['Width'] ? parsedData[i]['Width'] : '',
            packageHeight: parsedData[i]['Height'] ? parsedData[i]['Height'] : '',
            packageSpecialInstructions: parsedData[i]['Special Instructions'] ? parsedData[i]['Special Instructions'] : '',
            hzGoods: parsedData[i]['HZ Goods'] ? parsedData[i]['HZ Goods'] : '',
            docReference: parsedData[i]['docReference'],
            rejectedReason: 'NO',
            status: parsedData[i]['Status'],
            hblNumber: parsedData[i]['HBL#'] ? parsedData[i]['HBL#'] : '',
            hawbNumber: parsedData[i]['HAWB#'] ? parsedData[i]['HAWB#'] : '',
            modeOfShipment: parsedData[i]['Mode Of Shipment'] ? parsedData[i]['Mode Of Shipment'] : '',
          };
          formatedJson[index]['lines'].push(tempObj2);
        }
      }

      const checkErrors = formatedJson.map(async (obj: any) => {
        const valid: any = await this.forwarderConfirmationValidation.forwarderConfirmationValidation(obj, session);
        if (!valid.status) {
          //checking for header validations first then line validations
          const linesCheck = obj.lines.map(async (item: any) => {
            let linesValid: any
            if (item.modeOfShipment === 'Air') {
              linesValid = await this.forwarderConfirmationValidation.forwarderConfirmationLinesValidationAir(item);
            }
            if (item.modeOfShipment === 'Ocean') {
              linesValid = await this.forwarderConfirmationValidation.forwarderConfirmationLinesValidation(item);
            }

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

      console.log('finalData', finalData.length);
      return { finalData: finalData, file: fileData, errorArray: errorArray };
    } catch (err) {
      console.log(err);
      throw new HttpException(500, err.message);
    }
  };

  public forwarderConfirmationSubmit = async (validateData: any, fileData: any, session: any) => {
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

export default ForwarderConfirmationService;
