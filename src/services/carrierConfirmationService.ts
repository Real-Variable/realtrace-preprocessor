import { HttpException } from '../exceptions/HttpException';
import { FileUpload } from '../interfaces/fileuploads.interface';
import { isEmpty } from '../utils/util';
import xlsx from 'xlsx';
import { validate } from 'class-validator';
import { v4 as uuidv4 } from 'uuid';
import CarrierConfirmationValidation from '../validations/carrierConfirmationValidations';
import partyMasterModel from '../models/partyMasterModel';
import bookingRequestModel from '../models/bookingRequestsModel/bookingRequestsModel';
import carrierBookingsModel from '../models/carrierBookingsModel/carrierBookingsModel';

class CarrierConfirmationService {
  public partyMasterModel = partyMasterModel;
  public bookingRequestModel = bookingRequestModel;
  public carrierBookingsModel = carrierBookingsModel;
  public carrierConfirmationValidation = new CarrierConfirmationValidation();

  public carrierconfirmation = async (path: any, fileUpload: any, session: any) => {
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
      //  console.log('xlsxData', xlsxData);
      const docRef = xlsxData.map(async (element: any) => {
        const docRefDetails: any = await carrierBookingsModel.findOne({
          invoiceNumber: element['Invoice #'],
          bookingReference: element['Booking Ref #'],
          carrierReference: element['Carrier Ref #'],
        });
        if (docRefDetails) {
          element.docReference = docRefDetails['docReference'];
        } else {
          element.docReference = '';
        }

        return element;
      });
      const parsedData = await Promise.all(docRef);
      // console.log('parsedData dd', parsedData);
      for (const element of parsedData) {
        if (!element.docReference) {
          errorArray.push(`${element['Invoice #']},${element['Booking Ref #']} and ${element['Carrier Ref #']} combination is not found`);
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
                  carrierReference: parsedData[i]['Carrier Ref #'] ? parsedData[i]['Carrier Ref #'] : '',
                  bookingrequestNumber: parsedData[i]['Booking Ref #'] ? parsedData[i]['Booking Ref #'] : '',
                  invoiceNumber: parsedData[i]['Invoice #'] ? parsedData[i]['Invoice #'] : '',
                  bookingDate: parsedData[i]['Booking Date'] ? new Date(parsedData[i]['Booking Date']).toISOString().slice(0, 10) : '',

                  driverName: parsedData[i]['Driver Name'] ? parsedData[i]['Driver Name'] : '',
                  driverContact: parsedData[i]['Driver Contact #'] ? parsedData[i]['Driver Contact #'] : '',
                  carrierId: parsedData[i]['Carrier ID'] ? parsedData[i]['Carrier ID'] : '',
                  carrierName: parsedData[i]['Carrier Name'] ? parsedData[i]['Carrier Name'] : '',
                  shipperId: parsedData[i]['Shipper ID'] ? parsedData[i]['Shipper ID'] : '',
                  ShipperName: parsedData[i]['Shipper Name'] ? parsedData[i]['Shipper Name'] : '',
                  consigneeID: parsedData[i]['Consignee ID'] ? parsedData[i]['Consignee ID'] : '',
                  consigneeName: parsedData[i]['Consignee Name'] ? parsedData[i]['Consignee Name'] : '',
                  incoTerms: parsedData[i]['Inco Terms'] ? parsedData[i]['Inco Terms'] : '',
                  lines: [
                    {
                      docReference: parsedData[i]['docReference'] ? parsedData[i]['docReference'] : '',
                      hscode: parsedData[i]['HS Code'] ? parsedData[i]['HS Code'].toString() : '',
                      hsCodeDescription: parsedData[i]['HS Code Description'] ? parsedData[i]['HS Code Description'] : '',
                      brStatus: parsedData[i]['Status'] ? parsedData[i]['Status'] : '',
                      mblNumber: parsedData[i]['MBL#'] ? parsedData[i]['MBL#'] : '',
                      containerNumber: parsedData[i]['Container #'] ? parsedData[i]['Container #'] : '',
                      awbNumber: parsedData[i]['AWB #'] ? parsedData[i]['AWB #'] : '',
                      containerType: parsedData[i]['Container Type'] ? parsedData[i]['Container Type'] : '',
                      containerSize: parsedData[i]['Container Size'] ? parsedData[i]['Container Size'] : '',
                      containerTareWeight: parsedData[i]['Container Tare Weight'] ? parsedData[i]['Container Tare Weight'] : '',
                      containerPickUpDepot: parsedData[i]['Empty Container Pick Up Depot'] ? parsedData[i]['Empty Container Pick Up Depot'] : '',
                      pickUpDate: parsedData[i]['Empty Container Pick Up Date']
                        ? new Date(parsedData[i]['Empty Container Pick Up Date']).toISOString().slice(0, 10)
                        : '',
                      pickUpTime: parsedData[i]['Empty Container Pick Up time']
                        ? new Date(parsedData[i]['Empty Container Pick Up time']).toLocaleTimeString('it-IT')
                        : '',
                      payloadCapacity: parsedData[i]['Container Gross Weight'] ? parsedData[i]['Container Gross Weight'] : '',
                      containerNetWeight: parsedData[i]['Container Gross Weight'] - parsedData[i]['Container Tare Weight'],
                      WeightUOM: parsedData[i]['Weight UOM'] ? parsedData[i]['Weight UOM'] : '',

                      eta: parsedData[i]['ETA'] ? new Date(parsedData[i]['ETA']).toISOString().slice(0, 10) : '',
                      etd: parsedData[i]['ETD'] ? new Date(parsedData[i]['ETD']).toISOString().slice(0, 10) : '',
                      vessel: parsedData[i]['Vessel ID'] ? parsedData[i]['Vessel ID'] : '',
                      vesselName: parsedData[i]['Vessel Name'] ? parsedData[i]['Vessel Name'] : '',
                      voyage: parsedData[i]['Voyage #'] ? parsedData[i]['Voyage #'] : '',
                      vgaCutOffTime: parsedData[i]['VGA Cut Off Time'] ? new Date(parsedData[i]['VGA Cut Off Time']).toLocaleTimeString('it-IT') : '',
                      vesselDepartureTime: parsedData[i]['Vessel Departure Time']
                        ? new Date(parsedData[i]['Vessel Departure Time']).toLocaleTimeString('it-IT')
                        : '',
                      portOfOrigin: parsedData[i]['Port Of Origin'] ? parsedData[i]['Port Of Origin'] : '',
                      departureTerminal: parsedData[i]['Departure Terminal'] ? parsedData[i]['Departure Terminal'] : '',
                      oceanTransitTime: parsedData[i]['Ocean Transit Time']
                        ? new Date(parsedData[i]['Ocean Transit Time']).toLocaleTimeString('it-IT')
                        : '',
                      portOfDischarge: parsedData[i]['Port Of Discharge'] ? parsedData[i]['Port Of Discharge'] : '',
                      dischargeTerminal: parsedData[i]['Discharge Terminal'] ? parsedData[i]['Discharge Terminal'] : '',
                      hblNumber: parsedData[i]['HBL #'] ? parsedData[i]['HBL #'] : '',
                      ModeOfShipment: parsedData[i]['Mode Of Shipment'] ? parsedData[i]['Mode Of Shipment'] : '',
                      tranship: parsedData[i]['Tranship (Yes / No)'] ? parsedData[i]['Tranship (Yes / No)'] : '',
                      comments: parsedData[i]['Remarks'] ? parsedData[i]['Remarks'] : '',
                      flightNo: parsedData[i]['Flight #'] ? parsedData[i]['Flight #'] : '',
                      driverName: parsedData[i]['Driver Name'] ? parsedData[i]['Driver Name'] : '',
                      driverContact: parsedData[i]['Driver Contact #'] ? parsedData[i]['Driver Contact #'] : '',
                      cargoOperatorId: parsedData[i]['Cargo Operator ID'] ? parsedData[i]['Cargo Operator ID'] : '',
                      cargoOperatorName: parsedData[i]['Cargo Operator Name'] ? parsedData[i]['Cargo Operator Name'] : '',
                      flightDepartureTime: parsedData[i]['Flight Departure Time']
                        ? new Date(parsedData[i]['Flight Departure Time']).toLocaleTimeString('it-IT')
                        : '',
                      airTransitTime: parsedData[i]['Air Transit Time'] ? parsedData[i]['Air Transit Time'] : '',
                      hawbNumber: parsedData[i]['HAWB #'] ? parsedData[i]['HAWB #'] : ''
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
          const lines = {
            docReference: parsedData[i]['docReference'] ? parsedData[i]['docReference'] : '',
            hscode: parsedData[i]['HS Code'] ? parsedData[i]['HS Code'].toString() : '',
            hsCodeDescription: parsedData[i]['HS Code Description'] ? parsedData[i]['HS Code Description'] : '',
            brStatus: parsedData[i]['Status'] ? parsedData[i]['Status'] : '',
            mblNumber: parsedData[i]['MBL#'] ? parsedData[i]['MBL#'] : '',
            containerNumber: parsedData[i]['Container #'] ? parsedData[i]['Container #'] : '',
            awbNumber: parsedData[i]['AWB #'] ? parsedData[i]['AWB #'] : '',
            containerType: parsedData[i]['Container Type'] ? parsedData[i]['Container Type'] : '',
            containerSize: parsedData[i]['Container Size'] ? parsedData[i]['Container Size'] : '',
            containerTareWeight: parsedData[i]['Container Tare Weight'] ? parsedData[i]['Container Tare Weight'] : '',
            containerPickUpDepot: parsedData[i]['Empty Container Pick Up Depot'] ? parsedData[i]['Empty Container Pick Up Depot'] : '',
            pickUpDate: parsedData[i]['Empty Container Pick Up Date']
              ? new Date(parsedData[i]['Empty Container Pick Up Date']).toISOString().slice(0, 10)
              : '',
            pickUpTime: parsedData[i]['Empty Container Pick Up time']
              ? new Date(parsedData[i]['Empty Container Pick Up time']).toLocaleTimeString('it-IT')
              : '',
            payloadCapacity: parsedData[i]['Container Gross Weight'] ? parsedData[i]['Container Gross Weight'] : '',
            containerNetWeight: parsedData[i]['Container Gross Weight'] - parsedData[i]['Container Tare Weight'],
            WeightUOM: parsedData[i]['Weight UOM'] ? parsedData[i]['Weight UOM'] : '',

            eta: parsedData[i]['ETA'] ? new Date(parsedData[i]['ETA']).toISOString().slice(0, 10) : '',
            etd: parsedData[i]['ETD'] ? new Date(parsedData[i]['ETD']).toISOString().slice(0, 10) : '',
            vessel: parsedData[i]['Vessel ID'] ? parsedData[i]['Vessel ID'] : '',
            vesselName: parsedData[i]['Vessel Name'] ? parsedData[i]['Vessel Name'] : '',
            voyage: parsedData[i]['Voyage #'] ? parsedData[i]['Voyage #'] : '',
            vgaCutOffTime: parsedData[i]['VGA Cut Off Time'] ? new Date(parsedData[i]['VGA Cut Off Time']).toLocaleTimeString('it-IT') : '',
            vesselDepartureTime: parsedData[i]['Vessel Departure Time']
              ? new Date(parsedData[i]['Vessel Departure Time']).toLocaleTimeString('it-IT')
              : '',
            portOfOrigin: parsedData[i]['Port Of Origin'] ? parsedData[i]['Port Of Origin'] : '',
            departureTerminal: parsedData[i]['Departure Terminal'] ? parsedData[i]['Departure Terminal'] : '',
            oceanTransitTime: parsedData[i]['Ocean Transit Time'] ? new Date(parsedData[i]['Ocean Transit Time']).toLocaleTimeString('it-IT') : '',
            portOfDischarge: parsedData[i]['Port Of Discharge'] ? parsedData[i]['Port Of Discharge'] : '',
            dischargeTerminal: parsedData[i]['Discharge Terminal'] ? parsedData[i]['Discharge Terminal'] : '',
            hblNumber: parsedData[i]['HBL #'] ? parsedData[i]['HBL #'] : '',
            ModeOfShipment: parsedData[i]['Mode Of Shipment'] ? parsedData[i]['Mode Of Shipment'] : '',

            tranship: parsedData[i]['Tranship (Yes / No)'] ? parsedData[i]['Tranship (Yes / No)'] : '',
            comments: parsedData[i]['Remarks'] ? parsedData[i]['Remarks'] : '',
            flightNo: parsedData[i]['Flight #'] ? parsedData[i]['Flight #'] : '',
            driverName: parsedData[i]['Driver Name'] ? parsedData[i]['Driver Name'] : '',
            driverContact: parsedData[i]['Driver Contact #'] ? parsedData[i]['Driver Contact #'] : '',
            cargoOperatorId: parsedData[i]['Cargo Operator ID'] ? parsedData[i]['Cargo Operator ID'] : '',
            cargoOperatorName: parsedData[i]['Cargo Operator Name'] ? parsedData[i]['Cargo Operator Name'] : '',
            flightDepartureTime: parsedData[i]['Flight Departure Time']
              ? new Date(parsedData[i]['Flight Departure Time']).toLocaleTimeString('it-IT')
              : '',
            airTransitTime: parsedData[i]['Air Transit Time'] ? parsedData[i]['Air Transit Time'] : '',
            hawbNumber: parsedData[i]['HAWB #'] ? parsedData[i]['HAWB #'] : ''
          };
          formatedJson[index]['lines'].push(lines);
        }
      }

      const checkErrors = formatedJson.map(async (obj: any) => {
        const valid: any = await this.carrierConfirmationValidation.carrierConfirmationValidation(obj, session);
        if (!valid.status) {
          // checking for header validations first then line validations
          const linesCheck = obj.lines.map(async (item: any) => {
            let linesValid: any
            if (item.ModeOfShipment === 'Air') {
              linesValid = await this.carrierConfirmationValidation.carrierConfirmationLinesValidationAir(item);
            }
            if (item.ModeOfShipment === 'Ocean') {
              linesValid = await this.carrierConfirmationValidation.carrierConfirmationLinesValidation(item);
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
          //  console.log('or this');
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
      console.log('errorArray', errorArray);
      return { finalData: finalData, file: fileData, errorArray: errorArray };
    } catch (err) {
      console.log(err);
      throw new HttpException(500, err.message);
    }
  };

  public carrierconfirmationSubmit = async (validateData: any, fileData: any, session: any): Promise<any> => {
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

export default CarrierConfirmationService;
