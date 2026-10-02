import { Request, Response } from "express";
import fs from "fs";
import path from "path";
import Inventroy from "../../models/enlog/inventory.model";
import { SecurityContext } from "../../security/SecurityContext";

import { convertEDIFACTtoJSON } from "../../utils/ediConverter";
import { convertEdiJsonToRealTrace } from "../../utils/ediMapper";

class EnlogEdiController {
  public securityContext = new SecurityContext();

  constructor() { }

  public uploadEdiFile = async (req: Request, res: Response) => {
    try {
      if (!req.files || !req.files.files) {
        return res.status(400).json({ error: "No files uploaded" });
      }

      const uploadedFiles = Array.isArray(req.files.files)
        ? req.files.files
        : [req.files.files];

      const uploadDir = path.join(process.cwd(), "uploads");

      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }

      let allRecords: any[] = [];

      for (const file of uploadedFiles as any[]) {
        const uploadPath = path.join(uploadDir, `${Date.now()}_${file.name}`);

        try {
          await file.mv(uploadPath);

          const { ediJson, ediRaw } = convertEDIFACTtoJSON(uploadPath);
          const records = convertEdiJsonToRealTrace(ediJson, ediRaw);

          allRecords.push(...records);
        } finally {
          if (fs.existsSync(uploadPath)) {
            fs.unlinkSync(uploadPath);
          }
        }
      }

      if (!allRecords.length) {
        return res.status(400).json({ error: "No records extracted" });
      }

      const aggregateMap = new Map<string, any>();

      for (const r of allRecords) {
        if (!r.report_date || !r.product_id || !r.buyer || !r.supplier_code) continue;

        const key = `${r.report_date}_${r.product_id}_${r.buyer}_${r.supplier_code}`;

        if (!aggregateMap.has(key)) {
          aggregateMap.set(key, { ...r });
        } else {
          const existing = aggregateMap.get(key);

          existing.opening_quantity += r.opening_quantity;
          existing.closing_quantity += r.closing_quantity;
          existing.total_transfer_quantity += r.total_transfer_quantity;
          existing.total_delivered_quantity += r.total_delivered_quantity;
          existing.total_other_quantity += r.total_other_quantity;
        }
      }

      const finalRecords = Array.from(aggregateMap.values());

      const operations = finalRecords.map(record => ({
        updateOne: {
          filter: {
            report_date: record.report_date,
            product_id: record.product_id,
            buyer: record.buyer,
            supplier_code: record.supplier_code
          },
          update: { $set: record },
          upsert: true
        }
      }));

      const result = await Inventroy.bulkWrite(operations, {
        ordered: false
      });

      res.status(201).json({
        message: "Files processed successfully",
        totalFiles: uploadedFiles.length,
        totalRawRecords: allRecords.length,
        finalRecords: finalRecords.length,
        inserted: result.upsertedCount,
        modified: result.modifiedCount,
        matched: result.matchedCount
      });

    } catch (err: any) {
      console.error(err);
      res.status(500).json({
        error: "Failed to process files",
        message: err.message
      });
    }
  };

  public getInventory = async (req: Request, res: Response) => {
    try {
      const {
        report_date,
        product_id,
        buyer,
        supplier_code,
        warehouse_name
      } = req.query;

      const filter: any = {};

      if (report_date) filter.report_date = report_date;
      if (product_id) filter.product_id = product_id;
      if (buyer) filter.buyer = buyer;
      if (supplier_code) filter.supplier_code = supplier_code;
      if (warehouse_name) {
        filter.warehouse_name = {
          $regex: `^${warehouse_name}$`,
          $options: "i" // case-insensitive
        };
      }

      const data = await Inventroy.find(filter);

      res.status(200).json({
        count: data.length,
        data
      });

    } catch (err: any) {
      console.error(err);
      res.status(500).json({
        error: "Failed to fetch inventory",
        message: err.message
      });
    }
  };

  public getWareHouseInventory = async (req: Request, res: Response) => {
  try {
    const session: any = this.securityContext.session(req);
    if (!session) {
      return res.status(401).json({ status: false, message: "Unauthorized" });
    }

    const organizationName = session.getOrganizationName?.()?.trim();
    const operationType = session.getOperationType?.();

    if (!organizationName) {
      return res.status(400).json({
        status: false,
        message: "Organization name not found in token",
      });
    }
    if (!/^warehouse$/i.test(operationType)) {
      return res.status(403).json({
        status: false,
        message: "Only warehouse users can access inventory",
      });
    }
    const filter: any = {
      warehouse_name: organizationName,
    };

    console.log("Fetching inventory for warehouse:", organizationName);

    const data = await Inventroy.find(filter).sort({ createdAt: -1 });

    return res.status(200).json({
      status: true,
      warehouse: organizationName,
      count: data.length,
      data,
    });

  } catch (err: any) {
    console.error("getWareHouseInventory error:", err);
    return res.status(500).json({
      status: false,
      message: err.message || "Failed to fetch inventory",
    });
  }
};




}

export default EnlogEdiController;