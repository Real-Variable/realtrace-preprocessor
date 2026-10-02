import purchasOrderModel from '../models/purchasOrderModel/purchasOrderModel';
import partyMasterModel from '../models/partyMasterModel';
import bookingRequestModel from '../models/bookingRequestsModel/bookingRequestsModel';


import { Validator } from 'node-input-validator';
class ForwarderConfirmationValidation {
  public purchasOrderModel = purchasOrderModel;
  public partyMasterModel = partyMasterModel;
  public bookingRequestModel = bookingRequestModel;

  public forwarderConfirmationValidation = async (body: any, session: any) => {
    const sessionData = session;
    const userName = sessionData.getUsername();
    return new Promise(async (resolve, reject) => {
      const v = new Validator(body, {
        docReference: 'required',
        bookingrequestNumber: 'required',
        shipperId: 'required',
        ShipperName: 'required',
        invoiceNumber: 'required',
        lines: 'required|array',
        'lines.*.hscode': 'required',
        'lines.*.hsCodeDescription': 'required',
        'lines.*.commodityType': 'required',
        'lines.*.numberOfPackages': 'required',
        'lines.*.packageType': 'required',
        'lines.*.packageWeight': 'required',
        'lines.*.packageLength': 'required',
        'lines.*.packageWidth': 'required',
        'lines.*.packageHeight': 'required',
        'lines.*.packageSpecialInstructions': 'required',
        'lines.*.hzGoods': 'required',
        'lines.*.rejectedReason': 'required',
        'lines.*.status': 'required',
        'lines.*.modeOfShipment': 'required'
      });
      let matched: any = await v.check();
      const errorData: any = [];
      const shipperDetails: any = await partyMasterModel.find({ partyId: body.shipperId, designation: 'SHIPPER' });
      if (!shipperDetails.length) {
        errorData.push(`Shipper id:${body.shipperId} not found in system`);
        matched = false;
      }
      const bookingRequestDetails: any = await bookingRequestModel.find({
        invoiceNumber: body.invoiceNumber,
        forwarderBookingReference: body.bookingrequestNumber,
        fbrStatus: { "$ne": "open" }
      });
      console.log(bookingRequestDetails, "Booking details")
      if (bookingRequestDetails.length > 0) {
        errorData.push(
          `Invoice - ${body.invoiceNumber} and Booking Reference - ${body.bookingrequestNumber} combination already exists for given forwarder`,
        );
        matched = false;
      }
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

  public forwarderConfirmationLinesValidationAir = async (body: any) => {
    return new Promise(async (resolve, reject) => {
      const v = new Validator(body, {
        hscode: 'required',
        // docReference: 'required',
        hsCodeDescription: 'required',
        commodityType: 'required',
        numberOfPackages: 'required',
        packageType: 'required',
        packageWeight: 'required',
        packageLength: 'required',
        packageWidth: 'required',
        packageHeight: 'required',
        packageSpecialInstructions: 'required',
        hzGoods: 'required',
        // rejectedReason: 'required',
        status: 'required',
        modeOfShipment: 'required',
        hawbNumber: 'required',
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
  public forwarderConfirmationLinesValidation = async (body: any) => {
    return new Promise(async (resolve, reject) => {
      const v = new Validator(body, {
        hscode: 'required',
        // docReference: 'required',
        hsCodeDescription: 'required',
        commodityType: 'required',
        numberOfPackages: 'required',
        packageType: 'required',
        packageWeight: 'required',
        packageLength: 'required',
        packageWidth: 'required',
        packageHeight: 'required',
        packageSpecialInstructions: 'required',
        hzGoods: 'required',
        // rejectedReason: 'required',
        status: 'required',
        modeOfShipment: 'required',
        hblNumber: 'required',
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

export default ForwarderConfirmationValidation;
