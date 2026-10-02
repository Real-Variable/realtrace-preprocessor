import {
  Request,
  Response,
  NextFunction
} from "express";

import { XMLParser } from "fast-xml-parser";
import fs from "fs";
import path from "path";

import outboundModel from "../../models/transfesa/outbound.model";
import inventoryModel from "../../models/transfesa/inventory.model";

import { SecurityContext } from "../../security/SecurityContext";
import { TRANSFESSA_DIR } from "../../app";

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@_",
  removeNSPrefix: true,
  parseTagValue: false,
  parseAttributeValue: false,
  trimValues: true
});

class TransfesaController {
  public securityContext =
    new SecurityContext();

  constructor() { }

  private saveFile = (
    folder: string,
    fileName: string,
    data: string
  ) => {
    const dirPath = path.join(
      TRANSFESSA_DIR,
      folder
    );

    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, {
        recursive: true
      });
    }

    const filePath = path.join(
      dirPath,
      fileName
    );

    fs.writeFileSync(filePath, data);

    return filePath;
  };

  public uploadOutbound = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      if (
        !req.files ||
        !(req.files as any).file
      ) {
        return res.status(400).json({
          error: "File is required"
        });
      }

      const file: any =
        (req.files as any).file;

      const rawData =
        file.data.toString("utf-8");

      const fileName = file.name;

      let parsedData: any;
      let type = "";

      if (fileName.endsWith(".xml")) {
        type = "xml";
        parsedData =
          parser.parse(rawData);
      } else if (
        fileName.endsWith(".json")
      ) {
        type = "json";
        parsedData =
          JSON.parse(rawData);
      } else {
        return res.status(400).json({
          error:
            "Only XML/JSON allowed"
        });
      }

      const outbound =
        parsedData
          ?.warehousingOutboundNotificationMessage
          ?.warehousingOutboundNotification;

      const shipment =
        outbound
          ?.warehousingOutboundNotificationShipment;

      const firstItem =
        Array.isArray(
          shipment?.warehousingOutboundNotificationShipmentItem
        )
          ? shipment
            ?.warehousingOutboundNotificationShipmentItem[0]
          : shipment
            ?.warehousingOutboundNotificationShipmentItem;

      const additionalTradeItems =
        Array.isArray(
          firstItem
            ?.transactionalTradeItem
            ?.additionalTradeItemIdentification
        )
          ? firstItem
            ?.transactionalTradeItem
            ?.additionalTradeItemIdentification
          : [
            firstItem
              ?.transactionalTradeItem
              ?.additionalTradeItemIdentification
          ];

      const productCodeObj =
        additionalTradeItems.find(
          (x: any) =>
            x?.[
            "@_additionalTradeItemIdentificationTypeCode"
            ] ===
            "FOR_INTERNAL_USE_1"
        );

      const productTypeObj =
        additionalTradeItems.find(
          (x: any) =>
            x?.[
            "@_additionalTradeItemIdentificationTypeCode"
            ] ===
            "TYPE"
        );

      const logisticUnit =
        Array.isArray(
          firstItem?.logisticUnit
        )
          ? firstItem
            ?.logisticUnit[0]
          : firstItem
            ?.logisticUnit;

      const logisticIds =
        Array.isArray(
          logisticUnit
            ?.additionalLogisticUnitIdentification
        )
          ? logisticUnit
            ?.additionalLogisticUnitIdentification
          : [
            logisticUnit
              ?.additionalLogisticUnitIdentification
          ];

      const containerObj =
        logisticIds.find(
          (x: any) =>
            x?.[
            "@_additionalLogisticUnitIdentificationTypeCode"
            ] ===
            "FOR_INTERNAL_USE_1"
        );

      const mappedData = {
        shipmentId:
          outbound
            ?.warehousingOutboundNotificationIdentification
            ?.entityIdentification
            ?.toString()
            ?.trim() || "",

        documentStatus:
          outbound?.documentStatusCode
            ?.toString()
            ?.trim() || "",

        actionCode:
          outbound?.documentActionCode
            ?.toString()
            ?.trim() || "",

        shipFrom:
          shipment?.shipper
            ?.address?.name
            ?.toString()
            ?.trim() || "",

        shipTo:
          shipment?.shipTo
            ?.address?.name
            ?.toString()
            ?.trim() || "",

        plannedDeliveryDate:
          outbound
            ?.plannedDelivery
            ?.logisticEventDateTime
            ?.date
            ?.toString()
            ?.trim() || "",

        plannedDeliveryTime:
          outbound
            ?.plannedDelivery
            ?.logisticEventDateTime
            ?.time
            ?.toString()
            ?.trim() || "",

        plannedDispatchDate:
          shipment
            ?.plannedDespatch
            ?.logisticEventDateTime
            ?.date
            ?.toString()
            ?.trim() || "",

        actualDispatchDate:
          shipment
            ?.actualDespatch
            ?.logisticEventDateTime
            ?.date
            ?.toString()
            ?.trim() || "",

        actualDeliveryDate:
          shipment
            ?.actualDelivery
            ?.logisticEventDateTime
            ?.date
            ?.toString()
            ?.trim() || "",

        productId:
          firstItem
            ?.transactionalTradeItem
            ?.gtin
            ?.toString()
            ?.trim() || "",

        productCode:
          (
            typeof productCodeObj ===
              "string"
              ? productCodeObj
              : productCodeObj?.[
              "#text"
              ] || ""
          )
            .toString()
            .trim(),

        productDescription:
          (
            typeof firstItem
              ?.transactionalTradeItem
              ?.tradeItemDescription ===
              "string"
              ? firstItem
                ?.transactionalTradeItem
                ?.tradeItemDescription
              : firstItem
                ?.transactionalTradeItem
                ?.tradeItemDescription?.[
              "#text"
              ] || ""
          )
            .toString()
            .trim(),

        productType:
          (
            typeof productTypeObj ===
              "string"
              ? productTypeObj
              : productTypeObj?.[
              "#text"
              ] || ""
          )
            .toString()
            .trim(),

        lineItemNumber:
          firstItem?.lineItemNumber
            ?.toString()
            ?.trim() || "",

        plannedQuantity:
          (
            firstItem
              ?.plannedDispatchQuantity ||
            firstItem
              ?.plannedDespatchQuantity ||
            ""
          )
            .toString()
            .trim(),

        shippedQuantity:
          firstItem
            ?.actualDespatchQuantity
            ?.toString()
            ?.trim() || "",

        sscc:
          logisticUnit?.sscc
            ?.toString()
            ?.trim() || "",

        containerNumber:
          (
            typeof containerObj ===
              "string"
              ? containerObj
              : containerObj?.[
              "#text"
              ] || ""
          )
            .toString()
            .trim(),

        totalPackageQuantity:
          shipment
            ?.packageTotal?.[0]
            ?.totalPackageQuantity
            ?.toString()
            ?.trim() || "",

        totalWeight:
          (
            typeof shipment
              ?.packageTotal?.[0]
              ?.totalGrossWeight ===
              "string"
              ? shipment
                ?.packageTotal?.[0]
                ?.totalGrossWeight
              : shipment
                ?.packageTotal?.[0]
                ?.totalGrossWeight?.[
              "#text"
              ] || ""
          )
            .toString()
            .trim(),

        totalVolume:
          (
            typeof shipment
              ?.packageTotal?.[0]
              ?.totalGrossVolume ===
              "string"
              ? shipment
                ?.packageTotal?.[0]
                ?.totalGrossVolume
              : shipment
                ?.packageTotal?.[0]
                ?.totalGrossVolume?.[
              "#text"
              ] || ""
          )
            .toString()
            .trim(),

        shipmentStatus:
          shipment
            ?.warehousingOutboundStatusCode
            ?.toString()
            ?.trim() || "",

        warehouse: "Transfesa",

        fileName,

        fileType: type
      };

      const alreadyExists =
        await outboundModel.findOne({
          shipmentId:
            mappedData.shipmentId,
          warehouse:
            mappedData.warehouse
        });

      if (alreadyExists) {
        return res.status(400).json({
          error:
            "Outbound record already exists"
        });
      }

      const savedPath =
        this.saveFile(
          "outbound",
          fileName,
          rawData
        );

      const savedOutbound =
        await outboundModel.create({
          ...mappedData,
          filePath: savedPath,
          rawData: parsedData
        });

      return res.status(200).json({
        success: true,
        module: "outbound",
        mappedData:
          savedOutbound
      });

    } catch (error: any) {
      return res.status(400).json({
        error:
          "Invalid outbound file",
        details: error?.message
      });
    }
  };

  public uploadInventory = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      if (
        !req.files ||
        !(req.files as any).file
      ) {
        return res.status(400).json({
          error: "File is required"
        });
      }

      const file: any =
        (req.files as any).file;

      const rawData =
        file.data.toString("utf-8");

      const fileName = file.name;

      let parsedData: any;
      let type = "";

      if (fileName.endsWith(".xml")) {
        type = "xml";
        parsedData =
          parser.parse(rawData);
      } else if (
        fileName.endsWith(".json")
      ) {
        type = "json";
        parsedData =
          JSON.parse(rawData);
      } else {
        return res.status(400).json({
          error:
            "Only XML/JSON allowed"
        });
      }

      const inventory =
        parsedData
          ?.inventoryReportMessage
          ?.inventoryReport ||
        parsedData
          ?.inventoryReport;

      const firstItem =
        Array.isArray(
          inventory
            ?.inventoryItemLocationInformation
        )
          ? inventory
            ?.inventoryItemLocationInformation[0]
          : inventory
            ?.inventoryItemLocationInformation;

      const productCodeObj =
        Array.isArray(
          firstItem
            ?.transactionalTradeItem
            ?.additionalTradeItemIdentification
        )
          ? firstItem
            ?.transactionalTradeItem
            ?.additionalTradeItemIdentification[0]
          : firstItem
            ?.transactionalTradeItem
            ?.additionalTradeItemIdentification;

      const inventoryStatuses =
        Array.isArray(
          firstItem
            ?.inventoryStatusLineItem
            ?.inventoryStatusQuantitySpecification
        )
          ? firstItem
            ?.inventoryStatusLineItem
            ?.inventoryStatusQuantitySpecification
          : [
            firstItem
              ?.inventoryStatusLineItem
              ?.inventoryStatusQuantitySpecification
          ];

      const getQuantityByStatus =
        (statusCode: string) => {
          const status =
            inventoryStatuses.find(
              (x: any) =>
                x?.inventoryStatusType ===
                statusCode
            );

          const quantity =
            status?.quantityOfUnits;

          if (
            typeof quantity ===
            "string" ||
            typeof quantity ===
            "number"
          ) {
            return quantity
              .toString()
              .trim();
          }

          return (
            quantity?.["#text"]
              ?.toString()
              ?.trim() || "0"
          );
        };

      const toNumber = (
        value: any
      ): number => {
        if (
          value === null ||
          value === undefined
        ) {
          return 0;
        }

        const cleanedValue = value
          .toString()
          .replace(",", ".")
          .trim();

        const parsed = Number(
          cleanedValue
        );

        return isNaN(parsed)
          ? 0
          : parsed;
      };

      const availableQuantity =
        getQuantityByStatus(
          "DISP"
        );

      const notAvailableQuantity =
        getQuantityByStatus(
          "NODISP"
        );

      const committedQuantity =
        getQuantityByStatus(
          "COMP"
        );

      const pendingQuantity =
        getQuantityByStatus(
          "PEND"
        );

      const totalQuantity = (
        toNumber(
          availableQuantity
        ) +
        toNumber(
          notAvailableQuantity
        ) +
        toNumber(
          committedQuantity
        ) +
        toNumber(
          pendingQuantity
        )
      ).toString();

      const mappedData = {
        reportDate:
          inventory
            ?.creationDateTime
            ?.toString()
            ?.trim() || "",

        warehouseId:
          firstItem
            ?.inventoryLocation
            ?.gln
            ?.toString()
            ?.trim() || "",

        productId:
          firstItem
            ?.transactionalTradeItem
            ?.gtin
            ?.toString()
            ?.trim() || "",

        internalProductCode:
          (
            typeof productCodeObj ===
              "string"
              ? productCodeObj
              : productCodeObj?.[
              "#text"
              ] || ""
          )
            .toString()
            .trim(),

        productQualityCode:
          firstItem
            ?.transactionalTradeItem
            ?.transactionalItemData
            ?.productQualityIndication
            ?.toString()
            ?.trim() || "",

        lineItemNumber:
          firstItem
            ?.inventoryStatusLineItem
            ?.lineItemNumber
            ?.toString()
            ?.trim() || "",

        warehouse: "Transfesa",

        availableQuantity,

        notAvailableQuantity,

        committedQuantity,

        pendingQuantity,

        totalQuantity,

        fileName,

        fileType: type
      };

      const alreadyExists =
        await inventoryModel.findOne({
          warehouseId:
            mappedData.warehouseId,
          reportDate:
            mappedData.reportDate,
          warehouse:
            mappedData.warehouse
        });

      if (alreadyExists) {
        return res.status(400).json({
          error:
            "Inventory record already exists"
        });
      }

      const savedPath =
        this.saveFile(
          "inventory",
          fileName,
          rawData
        );

      const savedInventory =
        await inventoryModel.create({
          ...mappedData,
          filePath: savedPath,
          rawData: parsedData
        });

      return res.status(200).json({
        success: true,
        module: "inventory",
        mappedData:
          savedInventory
      });

    } catch (error: any) {
      return res.status(400).json({
        error:
          "Invalid inventory file",
        details: error?.message
      });
    }
  };

  public getOutboundByWarehouse =
    async (
      req: Request,
      res: Response,
      next: NextFunction
    ) => {
      try {
        const data =
          await outboundModel
            .find(
              {
                warehouse:
                  "Transfesa"
              },
              {
                rawData: 0,
                __v: 0,
                createdAt: 0,
                updatedAt: 0
              }
            )
            .lean();

        const formattedData =
          data.map(
            (item: any) => ({
              _id: item._id,
              shipmentId:
                item.shipmentId,
              documentStatus:
                item.documentStatus,
              actionCode:
                item.actionCode,
              shipFrom:
                item.shipFrom,
              shipTo:
                item.shipTo,

              plannedDelivery:
                item.plannedDeliveryDate &&
                  item.plannedDeliveryTime
                  ? `${item.plannedDeliveryDate} ${item.plannedDeliveryTime}`
                  : "",

              plannedDispatchDate:
                item.plannedDispatchDate,

              actualDispatchDate:
                item.actualDispatchDate,

              actualDeliveryDate:
                item.actualDeliveryDate,

              productId:
                item.productId,

              productCode:
                item.productCode,

              productDescription:
                item.productDescription,

              productType:
                item.productType,

              lineItemNumber:
                item.lineItemNumber,

              plannedQuantity:
                item.plannedQuantity,

              shippedQuantity:
                item.shippedQuantity,

              sscc:
                item.sscc,

              containerNumber:
                item.containerNumber,

              totalPackageQuantity:
                item.totalPackageQuantity,

              totalWeight:
                item.totalWeight,

              totalVolume:
                item.totalVolume,

              shipmentStatus:
                item.shipmentStatus,

              warehouse:
                item.warehouse,

              fileName:
                item.fileName,

              fileType:
                item.fileType,

              filePath:
                item.filePath
            })
          );

        return res.status(200).json({
          success: true,
          count:
            formattedData.length,
          data: formattedData
        });

      } catch (error: any) {
        return res.status(500).json({
          success: false,
          error:
            "Failed to fetch outbound data",
          details:
            error?.message
        });
      }
    };

  public getInventoryByWarehouse =
    async (
      req: Request,
      res: Response,
      next: NextFunction
    ) => {
      try {
        const data =
          await inventoryModel
            .find(
              {
                warehouse:
                  "Transfesa"
              },
              {
                rawData: 0,
                __v: 0,
                createdAt: 0,
                updatedAt: 0
              }
            )
            .lean();

        const formattedData =
          data.map(
            (item: any) => ({
              _id: item._id,

              reportDate:
                item.reportDate,

              warehouseId:
                item.warehouseId,

              productId:
                item.productId,

              internalProductCode:
                item.internalProductCode,

              productQualityCode:
                item.productQualityCode,

              lineItemNumber:
                item.lineItemNumber,

              availableQuantity:
                item.availableQuantity,

              notAvailableQuantity:
                item.notAvailableQuantity,

              committedQuantity:
                item.committedQuantity,

              pendingQuantity:
                item.pendingQuantity,

              totalQuantity:
                item.totalQuantity,

              warehouse:
                item.warehouse,

              fileName:
                item.fileName,

              fileType:
                item.fileType,

              filePath:
                item.filePath
            })
          );

        return res.status(200).json({
          success: true,
          count:
            formattedData.length,
          data: formattedData
        });

      } catch (error: any) {
        return res.status(500).json({
          success: false,
          error:
            "Failed to fetch inventory data",
          details:
            error?.message
        });
      }
    };

  public getOutbound = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const session =
        this.securityContext.session(req);

      if (!session) {
        return res.status(401).json({
          success: false,
          msg: "Unauthorized"
        });
      }

      const operationType =
        session.getOperationType();

      const organizationName =
        session.getOrganizationName();

      const organizationId =
        session.getOrganizationId?.() || "";

      let warehouse = "";

      if (operationType === "wareHouse") {
        warehouse = organizationName;
      } else {
        warehouse = organizationId;
      }

      if (!warehouse) {
        return res.status(400).json({
          success: false,
          msg: "Warehouse not found in token"
        });
      }

      const data = await outboundModel
        .find(
          {
            warehouse
          },
          {
            rawData: 0,
            __v: 0,
            createdAt: 0,
            updatedAt: 0
          }
        )
        .lean();

      const formattedData = data.map(
        (item: any) => ({
          _id: item._id,

          shipmentId:
            item.shipmentId,

          documentStatus:
            item.documentStatus,

          actionCode:
            item.actionCode,

          shipFrom:
            item.shipFrom,

          shipTo:
            item.shipTo,

          plannedDelivery:
            item.plannedDeliveryDate &&
              item.plannedDeliveryTime
              ? `${item.plannedDeliveryDate} ${item.plannedDeliveryTime}`
              : "",

          plannedDispatchDate:
            item.plannedDispatchDate,

          actualDispatchDate:
            item.actualDispatchDate,

          actualDeliveryDate:
            item.actualDeliveryDate,

          productId:
            item.productId,

          productCode:
            item.productCode,

          productDescription:
            item.productDescription,

          productType:
            item.productType,

          lineItemNumber:
            item.lineItemNumber,

          plannedQuantity:
            item.plannedQuantity,

          shippedQuantity:
            item.shippedQuantity,

          sscc:
            item.sscc,

          containerNumber:
            item.containerNumber,

          totalPackageQuantity:
            item.totalPackageQuantity,

          totalWeight:
            item.totalWeight,

          totalVolume:
            item.totalVolume,

          shipmentStatus:
            item.shipmentStatus,

          warehouse:
            item.warehouse,

          fileName:
            item.fileName,

          fileType:
            item.fileType,

          filePath:
            item.filePath
        })
      );

      return res.status(200).json({
        success: true,
        count: formattedData.length,
        data: formattedData
      });

    } catch (error: any) {
      return res.status(
        error?.status || 500
      ).json({
        success: false,
        msg:
          error?.message ||
          "Failed to fetch outbound data"
      });
    }
  };

  public getInventory = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const session =
        this.securityContext.session(req);

      if (!session) {
        return res.status(401).json({
          success: false,
          msg: "Unauthorized"
        });
      }

      const operationType =
        session.getOperationType();

      const organizationName =
        session.getOrganizationName();

      const organizationId =
        session.getOrganizationId?.() || "";

      let warehouse = "";

      if (operationType === "wareHouse") {
        warehouse = organizationName;
      } else {
        warehouse = organizationId;
      }

      if (!warehouse) {
        return res.status(400).json({
          success: false,
          msg: "Warehouse not found in token"
        });
      }

      const data = await inventoryModel
        .find(
          {
            warehouse
          },
          {
            rawData: 0,
            __v: 0,
            createdAt: 0,
            updatedAt: 0
          }
        )
        .lean();

      const formattedData = data.map(
        (item: any) => ({
          _id: item._id,

          reportDate:
            item.reportDate,

          warehouseId:
            item.warehouseId,

          productId:
            item.productId,

          internalProductCode:
            item.internalProductCode,

          productQualityCode:
            item.productQualityCode,

          lineItemNumber:
            item.lineItemNumber,

          availableQuantity:
            item.availableQuantity,

          notAvailableQuantity:
            item.notAvailableQuantity,

          committedQuantity:
            item.committedQuantity,

          pendingQuantity:
            item.pendingQuantity,

          totalQuantity:
            item.totalQuantity,

          warehouse:
            item.warehouse,

          fileName:
            item.fileName,

          fileType:
            item.fileType,

          filePath:
            item.filePath
        })
      );

      return res.status(200).json({
        success: true,
        count: formattedData.length,
        data: formattedData
      });

    } catch (error: any) {
      return res.status(
        error?.status || 500
      ).json({
        success: false,
        msg:
          error?.message ||
          "Failed to fetch inventory data"
      });
    }
  };
}

export default TransfesaController;