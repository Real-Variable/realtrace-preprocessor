import ShipmentBooking from "../models/shipmentModel/ShipmentBooking";
import moment from "moment";

export const generateForwarderReference = async () => {
  const today = moment().format("YYYYMMDD");

  const lastBooking = await ShipmentBooking.findOne({
    "forwarderContractResponses.forwarderReference": {
      $regex: `FRB-${today}`
    }
  })
    .sort({ createdAt: -1 })
    .lean();

  let sequence = 1;

  if (lastBooking?.forwarderContractResponses?.length) {
    const refs = lastBooking.forwarderContractResponses
      .map(r => r.forwarderReference)
      .filter(ref => ref?.startsWith(`FRB-${today}`));

    if (refs.length) {
      const lastSeq = Math.max(
        ...refs.map(ref => parseInt(ref.split("-")[2]))
      );

      sequence = lastSeq + 1;
    }
  }

  const paddedSeq = String(sequence).padStart(4, "0");

  return `FRB-${today}-${paddedSeq}`;
};