import { Validator } from 'node-input-validator';
import purchasOrderModel from '../models/purchasOrderModel/purchasOrderModel';
import partyMasterModel from '../models/partyMasterModel';

class ReturnOrderValidation {
  public purchasOrderModel = purchasOrderModel;
  public partyMasterModel = partyMasterModel;

  public returnOrderValidation = async (body: any, session: any) => {
    const sessionData = session;
    const userName = sessionData.getUsername(); //logged in user
    return new Promise(async (resolve, reject) => {
      const v = new Validator(body, {
        supplierId: 'required',
        supplierName: 'required',
        shipToAddress: 'required',
        returnDate: 'required|date',
        returnNumber: 'required',
        returnVersionNumber: 'required',
        withInvoice: 'required',
        invoiceNumber: 'required',
        InvoiceDate: 'required|date',
        lines: 'required|array',
        'lines.*.lineNumber': 'required',
        'lines.*.partType': 'required',
        'lines.*.category': 'required',
        'lines.*.partId': 'required',
        'lines.*.partDescription': 'required',
        'lines.*.QTY': 'required',
        'lines.*.primaryUOM': 'required',
        'lines.*.secondaryUOM': 'required',
        'lines.*.cancelStatus': 'required',
        'lines.*.shippedBySelf': 'required',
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

  public returnOrderLinesValidation = async (body: any) => {
    return new Promise(async (resolve, reject) => {
      const v = new Validator(body, {
        lineNumber: 'required',
        partType: 'required',
        category: 'required',
        partId: 'required',
        partDescription: 'required',
        QTY: 'required',
        primaryUOM: 'required',
        secondaryUOM: 'required',
        cancelStatus: 'required',
        shippedBySelf: 'required',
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

export default ReturnOrderValidation;
