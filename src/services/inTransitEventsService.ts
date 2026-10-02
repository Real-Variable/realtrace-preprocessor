import { HttpException } from '../exceptions/HttpException';
import { FileUpload } from '../interfaces/fileuploads.interface';
import { isEmpty } from '../utils/util';
import xlsx from 'xlsx';
import { validate } from 'class-validator';
import inTransitEventsModel from '../models/inTransitEventsModel/inTransitEventsModel';
import InTransEventsValidtion from '../validations/inTransitEventsValidations';
import masterEventsModel from '../models/masterEvents';

class InTransitEventsService {
  public inTransitEventsModel = inTransitEventsModel;
  public inTransEventsValidtion = new InTransEventsValidtion();
  public masterEventsModel = masterEventsModel;

  public inTransitEvents = async (path: any, fileUpload: any, session: any) => {
    const uploadPath = path;
    const fileData = fileUpload;
    const sessionData = session;
    const userName = sessionData.getUsername();

    try {
      const file = xlsx.readFile(uploadPath, { type: 'binary', cellDates: true });
      const sheetNames = file.SheetNames;
      sheetNames.length = 1;
      const totalSheets = sheetNames.length;
      const parsedData = [];
      for (let i = 0; i < totalSheets; i++) {
        const tempData = xlsx.utils.sheet_to_json(file.Sheets[sheetNames[i]]);
        parsedData.push(...tempData);
      }
      // console.log('parsedData', parsedData);
      const inTransEvents = parsedData.map(async (item: any) => {
        const obj = {
          bookingReferenceId: item['Booking Ref #'],
          carrierReferenceId: item['Carrier Ref #'],
          carrierID: item['Carrier ID'],
          carrierName: item['Carrier Name'],
          forwarderName: item['Forwarder Name'],
          forwarderID: item['Forwarder ID'],
          containerId: item['Container #'],
          invoiceId: item['Invoice #'],
          HBLId: item['HBL#'],
          MBLId: item['MBL#'],
          vesselID: item['Vessel ID'],
          vesselName: item['Vessel Name'],
          voyageId: item['Voyage #'],
          shipperID: item['Shipper ID'],
          shipperName: item['Shipper Name'],
          consigneeID: item['Consignee ID'],
          consigneeName: item['Consignee Name'],
          eventType: item['Event Type'],
          shipmentEventName: item['Shipment Event Name'],
          shipmentEventDate: item['Shipment Event Date'] ? item['Shipment Event Date'] : '',
          ShipmentEventTime: item['Shipment Event Time'] ? new Date(item['Shipment Event Time']).toLocaleTimeString('it-IT') : '',
          latitude: item['Latitude'] ? item['Latitude'] : '',
          longitude: item['Longitude'] ? item['Longitude'] : '',
          origin: item['Origin'] ? item['Origin'] : '',
          destination: item['Destination'] ? item['Destination'] : '',
          changeInETA: item['Change in ETA'],
          remarks: item['Remarks'],
          originLatitude: item['Origin Latitude'] ? item['Origin Latitude'] : '',
          originLongitude: item['Origin Longitude'] ? item['Origin Longitude'] : '',
          destinationLatitude: item['Destination Latitude'] ? item['Destination Latitude'] : '',
          destinationLongitude: item['Destination Longitude'] ? item['Destination Longitude'] : '',
          hscode: item['HS Code'] ? item['HS Code'].toString() : '',
          hscodeDescription: item['HS Code Description'] ? item['HS Code Description'] : '',
          uploadedBy: userName,
          source: 'xlsx',
        };
        const valid: any = await this.inTransEventsValidtion.inTransEventsValidtion(obj, session);
        if (!valid.status) {
          (obj['preCheckValidationMessage'] = valid['errorData']), (obj['preCheckValidationStatus'] = false);
        } else {
          (obj['preCheckValidationMessage'] = valid['errorData']), (obj['preCheckValidationStatus'] = true);
        }
        return obj;
      });
      const InTransitData = await Promise.all(inTransEvents);
      // console.log('InTransitData here', InTransitData);
      const eventCheck = InTransitData.map(async obj => {
        const event = await masterEventsModel.findOne({ eventName: obj.shipmentEventName, eventMapping: obj.eventType });
        console.log('event here', event);
        if (event) {
          obj['eventMapping'] = event.eventMapping;
          obj['eventGroup'] = event.eventGroup;
        } else {
          obj['eventMapping'] = '';
          obj['eventGroup'] = '';
        }
        return obj;
      });
      const eventdata = await Promise.all(eventCheck);
      return { finalData: eventdata, file: fileData };
    } catch (err) {
      console.log(err);
      throw new HttpException(500, 'Internal server error');
    }
  };

  public inTransitEventsSubmit = async (validateData: any, fileData: any, session: any) => {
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
      throw new HttpException(500, 'Internal server error');
    }
  };
}

export default InTransitEventsService;
