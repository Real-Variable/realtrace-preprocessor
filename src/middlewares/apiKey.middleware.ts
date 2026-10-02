import { Request, Response, NextFunction } from "express";
import ApiClientModel from "../models/APIKEY/apikey.model";

export const validateApiKeyWithClient = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    console.log("---- API KEY MIDDLEWARE START ----");

    const apiKey = (req.headers["x-api-key"] as string)?.trim();
    const authHeader = (req.headers["authorization"] as string)?.trim();

    console.log("Headers:", req.headers);
    console.log("Extracted apiKey:", apiKey);
    console.log("Extracted authHeader:", authHeader);

    if (!apiKey) {
      console.log("❌ Missing API Key");
      return res.status(401).json({
        success: false,
        message: "API key missing"
      });
    }

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      console.log("❌ Invalid Authorization Header");
      return res.status(401).json({
        success: false,
        message: "Authorization header invalid"
      });
    }

    const clientId = authHeader.split(" ")[1]?.trim();

    console.log("Extracted clientId:", clientId);

    if (!clientId) {
      console.log("❌ ClientId missing after parsing");
      return res.status(401).json({
        success: false,
        message: "ClientId missing in Authorization header"
      });
    }

    console.log("🔍 Querying DB with:", {
      clientId,
      apiKey,
      status: "active"
    });

    const client = await (ApiClientModel as any)
      .findOne({
        clientId,
        apiKey,
        status: "active"
      })
      .lean();

    console.log("DB Result:", client);

    if (!client) {
      console.log("❌ No matching client found in DB");
      return res.status(403).json({
        success: false,
        message: "Invalid API key or clientId"
      });
    }

    console.log("✅ Client validated:", client.clientId);
    console.log("Permissions:", client.permissions);

    (req as any).client = {
      clientId: client.clientId,
      permissions: client.permissions
    };

    console.log("---- API KEY MIDDLEWARE END ----");

    next();
  } catch (error) {
    console.error("🔥 Middleware Error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error in API validation"
    });
  }
};