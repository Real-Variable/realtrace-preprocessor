import ShipmentCounter from "../models/shipmentModel/shipmentCounter.model";
import moment from "moment";

class ShipmentReferenceService {

  public async generate(organizationId: string): Promise<string> {
    const yearMonth = moment().format("YYYYMM");

    const counter = await ShipmentCounter.findOneAndUpdate(
      { organizationId, yearMonth },
      { $inc: { sequence: 1 } },
      { new: true, upsert: true }
    );

    const paddedSequence = counter!.sequence.toString().padStart(5, "0");

    return `SHP-${organizationId}-${yearMonth}-${paddedSequence}`;
  }

}

export default new ShipmentReferenceService();
