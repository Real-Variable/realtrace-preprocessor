import purchasOrderModel from '../models/purchasOrderModel/purchasOrderModel';
import partyMasterModel from '../models/partyMasterModel';

import bookingRequestModel from '../models/bookingRequestsModel/bookingRequestsModel';

import { Validator } from 'node-input-validator';
class BookingRequestsValidtion {
  public purchasOrderModel = purchasOrderModel;
  public partyMasterModel = partyMasterModel;
  public bookingRequestModel = bookingRequestModel;

  public bookingRequestsValidation = async (body: any, session: any) => {
    const sessionData = session;
    const userName = sessionData.getUsername();
    return new Promise(async (resolve, reject) => {
      const v = new Validator(body, {
        // purchaseOrderNumber: 'required',
        invoiceDate: 'required|date',
        pickupLocation: 'required',
        pickupCountry: 'required',
        pickupZipCode: 'required',
        pickupDate: 'required|date',
        readyBytime: 'required',
        consigneeID: 'required',
        consigneeName: 'required',
        dropoffLocation: 'required',
        dropoffCountry: 'required',
        dropoffZipCode: 'required',
        consigneeEamilAddress: 'required|email',
        consingneeContactNumber: 'required',
        modeofShipment: 'required',
        forwarderID: 'required',
        forwarderName: 'required',
        invoiceNumber: 'required',
        forwarderBookingReference: 'required',
        chaID: 'required',
        chaName: 'required',
        requestedDateOfDelivery: 'required|date',
        incoTerms: 'required',
        lines: 'required|array',
        'lines.*.commodityType': 'required',
        'lines.*.itemName': 'required',
        'lines.*.itemDescription': 'required',
        'lines.*.hscode': 'required',
        'lines.*.hscodeDescription': 'required',
        'lines.*.batchNumber': 'required',
        'lines.*.lotNumber': 'required',
        'lines.*.serialNumber': 'required',
        'lines.*.numberofPackages': 'required',
        'lines.*.type': 'required',
        'lines.*.weight': 'required',
        'lines.*.length': 'required',
        'lines.*.height': 'required',
        'lines.*.width': 'required',
        'lines.*.specialInstructions': 'required',
        'lines.*.hazardousGoods': 'required',
        'lines.*.shipmentDate': 'required|date',
        'lines.*.shipmentDescription': 'required',
        'lines.*.forwarderID': 'required',
        'lines.*.forwarderName': 'required',
        'lines.*.quantity': 'required',
        'lines.*.requestedDateOfDelivery': 'required|date',
      });
      let matched: any = await v.check();
      const errorData: any = [];
      if (body.purchaseOrderNumber && body.purchaseOrderNumber !== 'NA') {
        const purchasOrderDetails = await purchasOrderModel.find({
          purchaseOrderNumber: body.purchaseOrderNumber,
          currentPoStatus: 'accepted',
          activeStatus: 'active',
          customerId: body.consigneeID,
        });
        if (!purchasOrderDetails.length) {
          errorData.push(`Purchase Order Number:${body.purchaseOrderNumber} is not in accepted stauts`);
          matched = false;
        }
      }
      const consigneeDetails: any = await partyMasterModel.find({ partyId: body.consigneeID, designation: 'CONSIGNEE' },{});
      const forwarderDetails: any = await partyMasterModel.find({ partyId: body.forwarderID, designation: 'FORWARDER' },{});
      console.log("consigneeDetails", consigneeDetails, forwarderDetails)
      if (!consigneeDetails.length) {
        errorData.push(`Consignee id:${body.consigneeID} not found in system`);
        matched = false;
      }
      if (!forwarderDetails.length) {
        errorData.push(`forwarder id:${body.forwarderID} not found in system`);
        matched = false;
      }

      const bookingRequestDetails: any = await bookingRequestModel.find({
        invoiceNumber: body.invoiceNumber,
        forwarderBookingReference: body.forwarderBookingReference,
        forwarderID: body.forwarderID,
      });
      console.log(bookingRequestDetails,"Booking details")
      if (bookingRequestDetails.length > 0) {
        errorData.push(
          `Invoice - ${body.invoiceNumber} and Booking Reference - ${body.forwarderBookingReference} combination already exists for given forwarder`,
        );
        matched = false;
      }

      // console.log('matched status final', matched);

      if (!matched) {
        Object.values(v.errors).forEach((val: any) => {
          if (!val.message.includes('*')) {
            errorData.push(`Invoice number:${body.invoiceNumber}-${val.message}`);
          }
        });

        return resolve({ status: false, msg: 'validation failed', errorData: errorData });
      } else {
        return resolve({ status: true, errorData: ['Valid'] });
      }
    });
  };
  public brLinesValidation = async (body: any) => {
    return new Promise(async (resolve, reject) => {
      const v = new Validator(body, {
        commodityType: 'required',
        itemName: 'required',
        itemDescription: 'required',
        hscode: 'required',
        hscodeDescription: 'required',
        batchNumber: 'required',
        lotNumber: 'required',
        serialNumber: 'required',
        // packageDetails: 'required|object',
        numberofPackages: 'required',
        type: 'required',
        weight: 'required',
        length: 'required',
        height: 'required',
        width: 'required',
        specialInstructions: 'required',
        hazardousGoods: 'required',
        shipmentDate: 'required|date',
        shipmentDescription: 'required',
        forwarderID: 'required',
        forwarderName: 'required',
        quantity: 'required',
        requestedDateOfDelivery: 'required|date',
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
  public bookingRequestsAndValidtion = async (body: any) => {
    return new Promise(async (resolve, reject) => {
      const bookingRequestDetails: any = await bookingRequestModel.find({
        invoiceNumber: body.invoiceNumber,
        forwarderBookingReference: body.forwarderBookingReference,
      });

      // console.log('bookingRequestDetails here', bookingRequestDetails);
      if (bookingRequestDetails.length) {
        //duplicate found so inform user that--need to ask
        for (const elm of bookingRequestDetails) {
          if (elm.activeStatus.toLowerCase() === 'active') {
            //change the status and push to kafka
            const bookingRequestModelDetails = await bookingRequestModel.updateOne(
              { _id: elm._id },
              {
                $set: {
                  activeStatus: 'inactive',
                },
              },
            );
          }
        }
      }

      return resolve({ status: true });
    });
  };

  public bookingRequestsFormValidtions = async (body: any) => {
    return new Promise(async (resolve, reject) => {
      try {
        const errorData = [];
        let matched = true;
        const consigneeDetails: any = await partyMasterModel.find({ partyId: body.consigneeID, designation: 'CONSIGNEE' });
        const forwarderDetails: any = await partyMasterModel.find({ partyId: body.forwarderID, designation: 'FORWARDER' });
        if (!consigneeDetails.length) {
          errorData.push(`Consignee id:${body.consigneeID} not found in system`);
          matched = false;
        }
        if (!forwarderDetails.length) {
          errorData.push(`forwarder id:${body.forwarderID} not found in system`);
          matched = false;
        }
        const bookingRequestDetails: any = await bookingRequestModel.find({
          invoiceNumber: body.invoiceNumber,
          forwarderBookingReference: body.forwarderBookingReference,
          forwarderID: body.forwarderID,
        });
        if (bookingRequestDetails.length > 0) {
          errorData.push(
            `Invoice - ${body.invoiceNumber} and Booking Reference - ${body.forwarderBookingReference} combination already exists for given forwarder`,
          );
          matched = false;
        }
        const purchaseOrderWithConsignee = await purchasOrderModel.find({
          createdBy: body.consigneeID,
          purchaseOrderNumber: body.purchaseOrderNumber,
        });
        if (!purchaseOrderWithConsignee.length) {
          errorData.push(`PO - ${body.purchaseOrderNumber} is not created by ${body.consigneeID}`);
          matched = false;
        }

        if (!matched) {
          return resolve({ status: false, msg: 'Validation failed', errorData: errorData });
        } else {
          return resolve({ status: true, errorData: ['valid'] });
        }
      } catch (error) {
        console.log('error', error);
        return reject(error);
      }
    });
  };
}

export default BookingRequestsValidtion;
