import { Validator } from 'node-input-validator';
import purchasOrderModel from '../models/purchasOrderModel/purchasOrderModel';
import partyMasterModel from '../models/partyMasterModel';
import wareHouseRequestModel from '../models/wareHouseModel/wareHouseRequestModel';

class WareHouseConfirmationValidation {
  public purchasOrderModel = purchasOrderModel;
  public partyMasterModel = partyMasterModel;

  public wareHouseConfirmationValidation = async (body: any, session: any) => {
    const sessionData = session;
    const userName = sessionData.getUsername(); //logged in user
    return new Promise(async (resolve, reject) => {
      const v = new Validator(body, {
        wareHouseBookingReferenceNumber: 'required',
        checkInDate: 'required|date',
        checkOutDate: 'required|date',
        purchaseOrderNumber: 'required',
        invoiceNumber: 'required',
        invoiceDate: 'required|date',
        forwarderBookingReferenceNumber: 'required',
        lines: 'required|array',
        'lines.*.wareHouseName': 'required',
        'lines.*.wareHouseId': 'required',
        'lines.*.commodityType': 'required',
        'lines.*.numberOfPackages': 'required',
        'lines.*.itemName': 'required',
        'lines.*.itemDescription': 'required',
        'lines.*.batchNumber': 'required',
        'lines.*.lotNumber': 'required',
        'lines.*.serialNumber': 'required',
        'lines.*.packageType': 'required',
        'lines.*.packageWeight': 'required',
        'lines.*.length': 'required',
        'lines.*.width': 'required',
        'lines.*.height': 'required',
        'lines.*.specialInstructions': 'required',
        'lines.*.hzgoods': 'required',
        'lines.*.status': 'required',
      });

      const matched = await v.check();
      const errorData: any = [];
      if (!matched) {
        Object.values(v.errors).forEach((val: any) => {
          if (!val.message.includes('*')) {
            errorData.push(`${val.message}`);
          }
        });
        return resolve({ status: false, msg: 'validation failed', errorData: errorData });
      } else {
        return resolve({ status: true, errorData: ['Valid'] });
      }
    });
  };

  public wareHouseConfirmationLinesValidation = async (body: any) => {
    return new Promise(async (resolve, reject) => {
      const v = new Validator(body, {
        wareHouseName: 'required',
        wareHouseId: 'required',
        commodityType: 'required',
        numberOfPackages: 'required',
        itemName: 'required',
        itemDescription: 'required',
        batchNumber: 'required',
        lotNumber: 'required',
        serialNumber: 'required',
        packageType: 'required',
        packageWeight: 'required',
        length: 'required',
        width: 'required',
        height: 'required',
        specialInstructions: 'required',
        hzgoods: 'required',
        status: 'required',
      });
      const matched = await v.check();
      const errorData: any = [];
      if (!matched) {
        Object.values(v.errors).forEach((val: any) => {
          errorData.push(`${val.message}`);
        });
        return resolve({ status: false, msg: 'validation failed', errorData: errorData });
      } else {
        return resolve({ status: true, errorData: ['Valid'] });
      }
    });
  };
}

export default WareHouseConfirmationValidation;
