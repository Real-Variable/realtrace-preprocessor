import purchasOrderModel from '../models/purchasOrderModel/purchasOrderModel';
import partyMasterModel from '../models/partyMasterModel';
import bookingRequestModel from '../models/bookingRequestsModel/bookingRequestsModel';
import carrierBookingsModel from '../models/carrierBookingsModel/carrierBookingsModel';
import masterCarrierListModel from '../models/masterCarrierList';

import { Validator } from 'node-input-validator';
class CarrierBookingsValidation {
  public purchasOrderModel = purchasOrderModel;
  public partyMasterModel = partyMasterModel;
  public bookingRequestModel = bookingRequestModel;
  public carrierBookingsModel = carrierBookingsModel;
  public masterCarrierListModel = masterCarrierListModel;

  public carrierBookingsValidation = async (body: any, session: any) => {
    const sessionData = session;
    const userName = sessionData.getUsername();
    return new Promise(async (resolve, reject) => {
      const v = new Validator(body, {
        carrierReference: 'required',
        carrierId: 'required',
        carrierName: 'required',
        invoiceNumber: 'required',
        bookingReference: 'required',
        pickupLocation: 'required',
        pickupCountry: 'required',
        pickupZipCode: 'required',
        pickupDate: 'required',
        readyBytime: 'required',
        dropoffLocation: 'required',
        dropoffCountry: 'required',
        dropoffZipCode: 'required',
        consigneeEamilAddress: 'required',
        consingneeContactNumber: 'required',
        incoTerms: 'required',
        lines: 'required|array',
        'lines.*.commodityType': 'required',
        'lines.*.hscode': 'required',
        'lines.*.hscodeDescription': 'required',
        'lines.*.numberofPackages': 'required',
        'lines.*.type': 'required',
        'lines.*.weight': 'required',
        'lines.*.length': 'required',
        'lines.*.height': 'required',
        'lines.*.width': 'required',
        'lines.*.specialInstructions': 'required',
        'lines.*.hazardousGoods': 'required',
      });
      let matched: any = await v.check();
      const errorData: any = [];
      //collection validations
      const bookingRequestDetails = await bookingRequestModel.find({
        invoiceNumber: body.invoiceNumber,
        forwarderBookingReference: body.bookingReference,
      });
      // console.log('bookingRequestDetails here', bookingRequestDetails);
      if (!bookingRequestDetails.length) {
        errorData.push(` Invoice:${body.invoiceNumber} and BR combination:${body.bookingReference} does not exists in system`);
        matched = false;
      }

      const carrierBookingsDetails = await carrierBookingsModel.find({
        invoiceNumber: body.invoiceNumber,
        bookingReference: body.bookingReference,
        carrierReference: body.carrierReference,
      });
      //console.log('carrierBookingsDetails here', carrierBookingsDetails);
      if (carrierBookingsDetails.length) {
        errorData.push(` Invoice:${body.invoiceNumber},BR:${body.bookingReference} and CR:${body.carrierReference} already exists in system`);
        matched = false;
      }
      // const carrierDetails = await partyMasterModel.find({ partyId: body.carrierId, designation: 'CARRIER' });
      // if (!carrierDetails.length) {
      //   errorData.push(`Carrier Details ${body.carrierId} does not exits in system`);
      //   matched = false;
      // }

      if (body.carrierName) {
        const carrierNameCheck = await masterCarrierListModel.find({ carrierName: body.carrierName });
        if (!carrierNameCheck.length) {
          errorData.push(`Carrier name-  ${body.carrierName} must match one of the supported carrierNames`);
          matched = false;
        }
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
  public carrierBookingsLinesValidation = async (body: any) => {
    return new Promise(async (resolve, reject) => {
      const v = new Validator(body, {
        commodityType: 'required',
        hscode: 'required',
        hscodeDescription: 'required',
        numberofPackages: 'required',
        type: 'required',
        weight: 'required',
        length: 'required',
        height: 'required',
        width: 'required',
        specialInstructions: 'required',
        hazardousGoods: 'required',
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

export default CarrierBookingsValidation;
