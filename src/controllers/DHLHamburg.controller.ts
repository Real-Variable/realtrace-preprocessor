import { Request, Response, NextFunction } from 'express';
import { SecurityContext } from '../security/SecurityContext';
import { ActualDeliveryModel } from '../models/DHL_Hamburg/actualDeliverySchemaModel';
import { StockDetailsModel } from '../models/DHL_Hamburg/stockDetailsModel';
import wareHouseRequestModel from '../models/wareHouseModel/wareHouseRequestModel';
import deliveryScheduleAuditModel from "../models/DHL_Hamburg/updatedelivery.model";
import { ContainerAtHarbourModel } from '../models/DHL_Hamburg/containerAtHarbour.model';
import ApiClientModel from '../models/APIKEY/apikey.model';
import { encrypt } from '../utils/encryption';


class DHLHamburgController {
    public securityContext = new SecurityContext();
    constructor() { }


    public getDHLDeliverySchedule = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const client = (req as any).client;

            if (!client) {
                return res.status(401).json({
                    success: false,
                    message: "Unauthorized"
                });
            }

            if (!client.permissions.includes("warehouse")) {
                return res.status(403).json({
                    success: false,
                    message: "Permission denied"
                });
            }

            const records = await deliveryScheduleAuditModel
                .find({
                    clientId: client.clientId,
                    $or: [
                        { isStockDeliveryUpdated: { $ne: true } },
                        { isActualDeliveryUpdated: { $ne: true } }
                    ]
                })
                .sort({ createdAt: -1 });

            if (!records.length) {
                return res.status(404).json({
                    success: false,
                    message: "No pending delivery schedule found"
                });
            }

            const response = records.map((item: any) => ({
                containerNumber: item.containerNumber,
                shipmentId: item.shipmentId,
                shipperName: item.shipperName,
                consigneeName: item.consigneeName,
                warehouseName: item.warehouseName,
                scheduledDeliveryDate: item.scheduledDeliveryDate,
                remarks: item.remarks
            }));

            return res.status(200).json(response);
        } catch (error) {
            next(error);
        }
    };

    public createOrUpdateActualDelivery = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const deliveries = req.body;

            if (!Array.isArray(deliveries) || deliveries.length === 0) {
                return res.status(400).json({
                    success: false,
                    msg: "Request body must be a non-empty array"
                });
            }

            const successRecords: any[] = [];
            const failedRecords: any[] = [];

            for (const item of deliveries) {
                try {
                    const {
                        shipmentId,
                        containerNumber,
                        deliveryDate,
                        truckPlateNumber,
                        driverName,
                        driverContactNumber,
                        consigneeName,
                        consigneeLocation,
                        truckDriverLicenseNumber,
                        gateOutTime
                    } = item;

                    if (!shipmentId || !containerNumber || !deliveryDate) {
                        failedRecords.push({
                            shipmentId,
                            containerNumber,
                            reason: "shipmentId, containerNumber and deliveryDate are required"
                        });
                        continue;
                    }

                    const existingAudit =
                        await deliveryScheduleAuditModel.findOne({
                            shipmentId,
                            containerNumber
                        });

                    if (!existingAudit) {
                        failedRecords.push({
                            shipmentId,
                            containerNumber,
                            reason: "Invalid shipmentId or containerNumber"
                        });
                        continue;
                    }

                    const encryptedLicense = truckDriverLicenseNumber
                        ? await encrypt(truckDriverLicenseNumber)
                        : null;

                    await ActualDeliveryModel.findOneAndUpdate(
                        { shipmentId, containerNumber },
                        {
                            shipmentId,
                            containerNumber,
                            deliveryDate: new Date(deliveryDate),
                            truckPlateNumber,
                            driverName,
                            consigneeName,
                            consigneeLocation,
                            driverContactNumber,
                            truckDriverLicenseNumber: encryptedLicense,
                            gateOutTime: gateOutTime ? new Date(gateOutTime) : null
                        },
                        { new: true, upsert: true }
                    );

                    await deliveryScheduleAuditModel.findOneAndUpdate(
                        { shipmentId, containerNumber },
                        {
                            $set: {
                                isActualDeliveryUpdated: true,
                                updatedAt: new Date()
                            }
                        }
                    );

                    successRecords.push({
                        shipmentId,
                        containerNumber
                    });

                } catch (error: any) {
                    failedRecords.push({
                        shipmentId: item?.shipmentId,
                        containerNumber: item?.containerNumber,
                        reason: error.message
                    });
                }
            }

            return res.status(200).json({
                success: failedRecords.length === 0,
                msg: "Actual delivery details processed",
                successRecords,
                failedRecords
            });

        } catch (error) {
            next(error);
        }
    };

    public createOrUpdateStockDetails = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const stockDetails = req.body;

            if (!Array.isArray(stockDetails) || stockDetails.length === 0) {
                return res.status(400).json({
                    success: false,
                    msg: "Request body must be a non-empty array"
                });
            }

            const successRecords: any[] = [];
            const failedRecords: any[] = [];

            for (const item of stockDetails) {
                try {
                    const {
                        shipmentId,
                        containerNumber,
                        packageDimensions,
                        packageType,
                        numberOfPackages,
                        batchNumber,
                        itemName,
                        itemDescription,
                        commodityType,
                        consigneeName,
                        consigneeLocation,
                        warehouseGateInDate,
                        packageWeight
                    } = item;

                    if (!shipmentId || !containerNumber || !warehouseGateInDate) {
                        failedRecords.push({
                            shipmentId,
                            containerNumber,
                            reason: "shipmentId, containerNumber and warehouseGateInDate are required"
                        });
                        continue;
                    }

                    const existingAudit =
                        await deliveryScheduleAuditModel.findOne({
                            shipmentId,
                            containerNumber
                        });

                    if (!existingAudit) {
                        failedRecords.push({
                            shipmentId,
                            containerNumber,
                            reason: "Invalid shipmentId or containerNumber"
                        });
                        continue;
                    }

                    await StockDetailsModel.findOneAndUpdate(
                        { shipmentId, containerNumber },
                        {
                            shipmentId,
                            containerNumber,
                            packageDimensions,
                            packageType,
                            numberOfPackages,
                            batchNumber,
                            consigneeName,
                            consigneeLocation,
                            itemName,
                            itemDescription,
                            commodityType,
                            warehouseGateInDate: new Date(warehouseGateInDate),
                            packageWeight
                        },
                        { new: true, upsert: true }
                    );

                    await deliveryScheduleAuditModel.findOneAndUpdate(
                        { shipmentId, containerNumber },
                        {
                            $set: {
                                isStockDeliveryUpdated: true,
                                updatedAt: new Date()
                            }
                        }
                    );

                    successRecords.push({
                        shipmentId,
                        containerNumber
                    });

                } catch (error: any) {
                    failedRecords.push({
                        shipmentId: item?.shipmentId,
                        containerNumber: item?.containerNumber,
                        reason: error.message
                    });
                }
            }

            return res.status(200).json({
                success: failedRecords.length === 0,
                msg: "Stock details processed",
                successRecords,
                failedRecords
            });

        } catch (error) {
            next(error);
        }
    };

    public createContainerAtHarbour = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const containers = req.body;

            if (!Array.isArray(containers) || containers.length === 0) {
                return res.status(400).json({
                    success: false,
                    msg: "Request body must be a non-empty array"
                });
            }

            const successRecords: any[] = [];
            const failedRecords: any[] = [];

            for (const item of containers) {
                try {
                    const {
                        shipmentId,
                        containerNumber,
                        pickupDate,
                        pickupTime
                    } = item;

                    if (!shipmentId || !containerNumber || !pickupDate || !pickupTime) {
                        failedRecords.push({
                            shipmentId,
                            containerNumber,
                            reason: "shipmentId, containerNumber, pickupDate and pickupTime are required"
                        });
                        continue;
                    }

                    const existingAudit =
                        await deliveryScheduleAuditModel.findOne({
                            shipmentId,
                            containerNumber
                        });

                    if (!existingAudit) {
                        failedRecords.push({
                            shipmentId,
                            containerNumber,
                            reason: "Invalid shipmentId or containerNumber"
                        });
                        continue;
                    }

                    const existing = await ContainerAtHarbourModel.findOne({
                        shipmentId,
                        containerNumber
                    });

                    if (existing?.isSubmitted) {
                        failedRecords.push({
                            shipmentId,
                            containerNumber,
                            reason: "Container pickup details already submitted"
                        });
                        continue;
                    }

                    if (existing) {
                        existing.pickupDate = pickupDate;
                        existing.pickupTime = pickupTime;
                        existing.isSubmitted = true;

                        await existing.save();
                    } else {
                        await ContainerAtHarbourModel.create({
                            clientId: "DHL_HAMBURG",
                            shipmentId,
                            containerNumber,
                            pickupDate,
                            pickupTime,
                            isSubmitted: true
                        });
                    }

                    successRecords.push({
                        shipmentId,
                        containerNumber
                    });

                } catch (error: any) {
                    failedRecords.push({
                        shipmentId: item?.shipmentId,
                        containerNumber: item?.containerNumber,
                        reason: error.message
                    });
                }
            }

            return res.status(200).json({
                success: failedRecords.length === 0,
                msg: "Container at harbour details processed",
                successRecords,
                failedRecords
            });

        } catch (error) {
            next(error);
        }
    };







}

export default DHLHamburgController;