import { Request, Response, NextFunction } from "express";
import ShipmentBooking from "../models/shipmentModel/ShipmentBooking";
import { SecurityContext } from "../security/SecurityContext";

export class BookingCountController {
  public securityContext = new SecurityContext();

  constructor() {}

  public bookingRequestInsights = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const session = this.securityContext.session(req);
    if (!session) {
      return res.status(401).json({ status: false, msg: "Unauthorized" });
    }

    const operationType = session.getOperationType()?.toLowerCase();
    const organizationId = session.getOrganizationId();
    const organizationName = session.getOrganizationName();

   
    const bookingType = "contract";

    if (!operationType) {
      return res.status(400).json({ msg: "Missing operationType in token" });
    }

    const isForwarder = operationType === "forwarder";
    const isShipper = operationType === "shipper";

    const filter: any = { bookingType };

    if (isShipper) {
      filter.organizationId = organizationId;
    } else if (isForwarder) {
      filter.forwarderOrganizationId = organizationId;
    }

    const result = await ShipmentBooking.aggregate([
      { $match: filter },
      { $unwind: "$status" },
      {
        $group: {
          _id: "$status.status",
          count: { $sum: 1 },
        },
      },
    ]);

    const counts: any = { Pending: 0, Accepted: 0, Rejected: 0 };
    result.forEach((r: any) => {
      const status = (r._id || "").toLowerCase();
      if (status === "pending") counts.Pending = r.count;
      if (status === "accepted") counts.Accepted = r.count;
      if (status === "rejected") counts.Rejected = r.count;
    });
    delete counts.Rejected;

    return res.status(200).json({
      role: operationType,
      counts,
    });
  } catch (error: any) {
    console.error("Error in bookingRequestInsights():", error);
    return res
      .status(500)
      .json({ msg: error.message || "Internal Server Error"});
  }
};


 public bookingRequestInsightsSpot = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const session = this.securityContext.session(req);
    if (!session) {
      return res.status(401).json({ status: false, msg: "Unauthorized" });
    }

    const operationType = session.getOperationType()?.toLowerCase();
    const organizationId = session.getOrganizationId();
    const organizationName = session.getOrganizationName();

   
    const bookingType = "spot";

    if (!operationType) {
      return res.status(400).json({ msg: "Missing operationType in token" });
    }

    const isForwarder = operationType === "forwarder";
    const isShipper = operationType === "shipper";

    const filter: any = { bookingType };

    if (isShipper) {
      filter.organizationId = organizationId;
    } else if (isForwarder) {
      filter.forwarderOrganizationId = organizationId;
    }

    const result = await ShipmentBooking.aggregate([
      { $match: filter },
      { $unwind: "$status" },
      {
        $group: {
          _id: "$status.status",
          count: { $sum: 1 },
        },
      },
    ]);

    const counts: any = { Pending: 0, Accepted: 0, Rejected: 0 };
    result.forEach((r: any) => {
      const status = (r._id || "").toLowerCase();
      if (status === "pending") counts.Pending = r.count;
      if (status === "accepted") counts.Accepted = r.count;
      if (status === "rejected") counts.Rejected = r.count;
    });

  

    return res.status(200).json({
      role: operationType,
      counts,
    });
  } catch (error: any) {
    console.error("Error in bookingRequestInsights():", error);
    return res
      .status(500)
      .json({ msg: error.message || "Internal Server Error" });
  }
};

}
