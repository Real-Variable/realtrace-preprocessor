import purchasOrderModel from '../models/purchasOrderModel/purchasOrderModel';
import partyMasterModel from '../models/partyMasterModel';
import masterCarrierListModel from '../models/masterCarrierList';

import { Validator } from 'node-input-validator';
class CarrierConfirmationValidation {
  public purchasOrderModel = purchasOrderModel;
  public partyMasterModel = partyMasterModel;
  public masterCarrierListModel = masterCarrierListModel;

  public carrierConfirmationValidation = async (body: any, session: any) => {
    const sessionData = session;
    const userName = sessionData.getUsername();
    return new Promise(async (resolve, reject) => {
      const v = new Validator(body, {
        carrierReference: 'required',
        bookingrequestNumber: 'required',
        invoiceNumber: 'required',
        bookingDate: 'required|date',
        // pickUpDate: 'required|date',
        // pickUpTime: 'required',
        driverName: 'required',
        driverContact: 'required',
        carrierId: 'required',
        carrierName: 'required',
        shipperId: 'required',
        ShipperName: 'required',
        consigneeID: 'required',
        consigneeName: 'required',
        incoTerms: 'required',
        lines: 'required|array',
        'lines.*.brStatus': 'required',
        'lines.*.WeightUOM': 'required',
        'lines.*.eta': 'required|date',
        'lines.*.etd': 'required|date',
        'lines.*.portOfOrigin': 'required',
        'lines.*.departureTerminal': 'required',
        'lines.*.portOfDischarge': 'required',
        'lines.*.dischargeTerminal': 'required',
        'lines.*.ModeOfShipment': 'required',
        'lines.*.tranship': 'required',

      });
      let matched: any = await v.check();
      const errorData: any = [];
      const consigneeDetails: any = await partyMasterModel.find({ partyId: body.consigneeID, designation: 'CONSIGNEE' });
      if (!consigneeDetails.length) {
        errorData.push(`Consignee id:${body.consigneeID} not found in system`);
        matched = false;
      }
      const shipperDetails: any = await partyMasterModel.find({ partyId: body.shipperId, designation: 'SHIPPER' });
      if (!shipperDetails.length) {
        errorData.push(`Shipper id:${body.shipperId} not found in system`);
        matched = false;
      }
      // const carrierDetails: any = await partyMasterModel.find({ partyId: body.carrierId, designation: 'CARRIER' });
      // if (!carrierDetails.length) {
      //   errorData.push(`Carrier id:${body.carrierId} not found in system`);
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
        console.log('v.errors', v.errors);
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
  public carrierConfirmationLinesValidation = async (body: any) => {
    return new Promise(async (resolve, reject) => {
      const v = new Validator(body, {
        hscode: 'required',
        hsCodeDescription: 'required',
        brStatus: 'required',
        mblNumber: 'required',
        containerNumber: 'required',
        containerType: 'required',
        containerSize: 'required',
        containerTareWeight: 'required',
        containerPickUpDepot: 'required',
        pickUpDate: 'required|date',
        pickUpTime: 'required',
        payloadCapacity: 'required',
        WeightUOM: 'required',
        eta: 'required|date',
        etd: 'required|date',
        vessel: 'required',
        vesselName: 'required',
        voyage: 'required',
        vgaCutOffTime: 'required',
        vesselDepartureTime: 'required',
        portOfOrigin: 'required',
        departureTerminal: 'required',
        oceanTransitTime: 'required',
        portOfDischarge: 'required',
        dischargeTerminal: 'required',
        hblNumber: 'required',
        ModeOfShipment: 'required',
        tranship: 'required',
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

  public carrierConfirmationLinesValidationAir = async (body: any) => {
    return new Promise(async (resolve, reject) => {
      const v = new Validator(body, {
        // hscode: 'required',
        // hsCodeDescription: 'required',
        brStatus: 'required',
        awbNumber: 'required',
        hawbNumber: 'required',
        // mblNumber: 'required',
        // containerNumber: 'required',
        // containerType: 'required',
        // containerSize: 'required',
        // containerTareWeight: 'required',
        // containerPickUpDepot: 'required',
        // pickUpDate: 'required|date',
        // pickUpTime: 'required',
        // payloadCapacity: 'required',
        WeightUOM: 'required',
        eta: 'required|date',
        etd: 'required|date',
        // vessel: 'required',
        // vesselName: 'required',
        // voyage: 'required',
        // vgaCutOffTime: 'required',
        // vesselDepartureTime: 'required',
        portOfOrigin: 'required',
        // departureTerminal: 'required',
        // oceanTransitTime: 'required',
        portOfDischarge: 'required',
        dischargeTerminal: 'required',
        ModeOfShipment: 'required',
        tranship: 'required',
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

export default CarrierConfirmationValidation;
