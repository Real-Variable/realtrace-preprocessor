import { Validator } from 'node-input-validator';
import purchasOrderModel from '../models/purchasOrderModel/purchasOrderModel';
import partyMasterModel from '../models/partyMasterModel';
import inTransitEventsModel from '../models/inTransitEventsModel/inTransitEventsModel';

class InTransEventsValidtion {
  public purchasOrderModel = purchasOrderModel;
  public partyMasterModel = partyMasterModel;
  public inTransitEventsModel = inTransitEventsModel;

  public inTransEventsValidtion = async (body: any, session: any) => {
    const sessionData = session;
    const userName = sessionData.getUsername(); //logged in user
    return new Promise(async (resolve, reject) => {
      const matched = true;
      const errorData: any = [];

      // const inTransitEventsDetails: any = await inTransitEventsModel.find({
      //   bookingReferenceId: body.bookingReferenceId,
      //   invoiceId: body.invoiceId,
      //   HBLId: body.HBLId,
      // });
      // if (inTransitEventsDetails.length) {
      //   errorData.push(
      //     `Duplicate event exists on bookingReferenceId:${body.bookingReferenceId}, invoiceId:${body.invoiceId} and  HBLId:${body.HBLId} `,
      //   );
      //   matched = false;
      // }

      if (!matched) {
        return resolve({ status: false, msg: 'validation failed', errorData: errorData });
      } else {
        return resolve({ status: true, errorData: [`valid`] });
      }
    });
  };
}

export default InTransEventsValidtion;
