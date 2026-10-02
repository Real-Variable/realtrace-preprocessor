import { Validator } from 'node-input-validator';
import purchasOrderModel from '../models/purchasOrderModel/purchasOrderModel';
import partyMasterModel from '../models/partyMasterModel';

class purchaseOrderValidtion {
  public purchasOrderModel = purchasOrderModel;
  public partyMasterModel = partyMasterModel;

  public purchaseOrderValidtion = async (body: any, session: any) => {
    const sessionData = session;
    const userName = sessionData.getUsername(); //logged in user
    return new Promise(async (resolve, reject) => {
      const v = new Validator(body, {
        purchaseOrderNumber: 'required',
        purchaseOrderDate: 'required|date',
        supplierId: 'required',
        supplierName: 'required',
        shipToAddress: 'required',
        purchaseOrderVersion: 'required',
        shippedBySelf: 'required',
        lines: 'required|array',
        'lines.*.number': 'required|integer',
        'lines.*.shipmentNumber': 'required|integer',
        'lines.*.partType': 'required',
        'lines.*.category': 'required',
        'lines.*.partId': 'required',
        'lines.*.partDescription': 'required',
        'lines.*.quantity': 'required',
        'lines.*.primaryUom': 'required',
        'lines.*.secondaryUom': 'required',
        'lines.*.needByDate': 'required|date',
        'lines.*.cancelStatus': 'required',
      });

      let matched = await v.check();
      const errorData: any = [];

      const purchasOrderDetails: any = await purchasOrderModel.find({
        purchaseOrderNumber: body.purchaseOrderNumber,
        purchaseOrderVersion: body.purchaseOrderVersion,
        customerId: userName,
      });

      if (purchasOrderDetails.length) {
        errorData.push(`Purchase order version:${body.purchaseOrderVersion} is already exists`);
        matched = false;
      }

      const supplierDetails: any = await partyMasterModel.find({ partyId: body.supplierId });
      if (!supplierDetails.length) {
        errorData.push(`Supplier id:${body.supplierId} does not  exists`);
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

  public poLinesValidation = async (body: any) => {
    return new Promise(async (resolve, reject) => {
      const v = new Validator(body, {
        number: 'required|integer',
        shipmentNumber: 'required',
        partType: 'required',
        category: 'required',
        partId: 'required',
        quantity: 'required',
        partDescription: 'required',
        primaryUom: 'required',
        secondaryUom: 'required',
        needByDate: 'required|date',
        cancelStatus: 'required',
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

  public purchaseOrderAndVersionValidatioin = async (body: any, session: any) => {
    const sessionData = session;
    const userName = sessionData.getUsername(); //logged in user
    return new Promise(async (resolve, reject) => {
      const purchasOrderDetails: any = await purchasOrderModel.find({
        purchaseOrderNumber: body.purchaseOrderNumber,
        purchaseOrderVersion: body.purchaseOrderVersion,
        customerId: userName,
      });
      // console.log('purchasOrderDetails at po and version check', purchasOrderDetails);
      if (purchasOrderDetails.length) {
        for (const elm of purchasOrderDetails) {
          if (elm.currentPoStatus.toLowerCase() === 'open') {
            //change the status and push to kafka
            const purchasOrderModelDetails = await purchasOrderModel.updateOne(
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
}

export default purchaseOrderValidtion;
