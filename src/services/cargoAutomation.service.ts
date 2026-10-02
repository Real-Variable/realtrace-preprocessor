import { triggerCargoes } from "../utils/cargoClient";
import { v4 as uuid } from "uuid";
import fetch from "node-fetch";
import axios from "axios";


export const autoCreateAndTrigger = async (booking: any) => {
  try {

    if (!booking?.forwarderAccepted) return;

    const shipmentReference =
      booking.shipmentReference || uuid().substring(0, 16);

    let carrierName;
    let containerNumber;
    let mblNumber;

    // ⭐ CONTRACT
    if (booking.forwarderContractResponses?.length) {
      const contract = booking.forwarderContractResponses[0];

      carrierName = contract.carrierName;
      containerNumber = contract.containerNumber;
      mblNumber = contract.mblNumber;
    }

    // ⭐ SPOT
    if (!carrierName && booking.forwarderSpotResponses?.length) {
      const accepted = booking.forwarderSpotResponses.find(
        (s:any)=>s.status === "Accepted"
      );

      if (accepted) {
        carrierName = accepted.carrier;
        containerNumber = accepted.containerNumber;
        mblNumber = accepted.mblNumber;
      }
    }

    if (!carrierName || (!containerNumber && !mblNumber)) {
      console.log("❌ Missing cargo data — skipping");
      return;
    }

  
    await fetch(`${process.env.CARGO_SERVICE_URL}/shipmentRegistrations`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.INTERNAL_TOKEN}`,
      },
      body: JSON.stringify({
        additionalInfo: [
          {
            shipmentRegistrationType: "byContainer",
            carrierName,
            containerNumber,
            mblNumber,
            bookingNumber: booking.carrierBookingNumber,
            shipmentMode: "INTERMODAL_SHIPMENT",
            incoTerms: booking.incoterms,
            shipmentType: "FCL",
            invoiceNumber: booking.invoiceNumber,
            shipperName: "AUTO",
            consigneeName: "AUTO",
            portOfOrigin: booking.fromName,
            portOfDestination: booking.to,
          },
        ],
      }),
    });

    // ⭐ TRIGGER CARGO
    await triggerCargoes(shipmentReference);

    console.log("✅ AUTO Cargo Triggered:", shipmentReference);

  } catch (err) {

    console.error("🔥 AUTO CARGO FAILED:", err);
  }
};


