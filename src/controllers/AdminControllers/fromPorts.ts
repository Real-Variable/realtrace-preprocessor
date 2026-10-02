import { Request, Response, NextFunction } from 'express';
import Port from '../../models/shipmentModel/ForwarderMaster';
import TradeLanes from '../../models/shipmentModel/Tradelanes.model'
import PartyMaster from '../../models/shipmentModel/PartyMaster';
import SelfRegistration from "../../models/shipmentModel/selfRegistration";
import { SecurityContext } from '../../security/SecurityContext';
import mongoose from 'mongoose';

export default class PortsController {
  public securityContext = new SecurityContext();
  constructor() { }
  public createSpotPort = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { fromName, toName, forwarderOrg, incoterms } = req.body;

      if (!fromName || !toName) {
        return res.status(400).json({ message: "Both fromName and toName are required" });
      }

      if (!Array.isArray(forwarderOrg) || forwarderOrg.length === 0) {
        return res.status(400).json({ message: "forwarderOrg must be a non-empty array" });
      }

      const fromTrade = await TradeLanes.findOne({ name: fromName.trim() });
      const toTrade = await TradeLanes.findOne({ name: toName.trim() });

      if (!fromTrade || !toTrade) {
        return res.status(400).json({ message: "fromName or toName not found in TradeLanes" });
      }

      const existing = await Port.findOne({
        fromName: fromName.trim(),
        toName: toName.trim(),
        bookingType: "spot",
      });

      if (existing) {
        return res.status(400).json({
          message: `Spot route from '${fromName}' to '${toName}' already exists`,
        });
      }

      const requestedOrgs = forwarderOrg
        .map((f: any) => (typeof f === "string" ? f.trim() : f.org?.trim()))
        .filter(Boolean);

      const parties = await PartyMaster.find({
        $or: [
          { organizationName: { $in: requestedOrgs } },
          { userName: { $in: requestedOrgs } },
          { organizationId: { $in: requestedOrgs } },
          { partyName: { $in: requestedOrgs } }
        ],
        partyType: "Forwarder",
        userType: "organization",
        activeStatus: "active",
        deleted: false
      });


      if (!parties || parties.length === 0) {
        return res.status(400).json({
          message: "No valid forwarders found in PartyMaster",
        });
      }

      const forwardersMap = new Map(
        parties.map((p: any) => [p.organizationName, p])
      );

      const finalForwarderOrg = requestedOrgs
        .filter(org => forwardersMap.has(org))
        .map(org => ({
          org,
          tradelaneStatus: "active",
        }));

      if (finalForwarderOrg.length === 0) {
        return res.status(400).json({
          message: "None of the provided forwarders exist in PartyMaster",
        });
      }

      const normalizedIncoterms = Array.isArray(incoterms)
        ? incoterms.map((t: any) => (typeof t === "string" ? t : t.term))
        : [];

      await Port.create({
        fromName: fromName.trim(),
        toName: toName.trim(),
        forwarderOrg: finalForwarderOrg,
        forwarders: finalForwarderOrg.map(f => f.org),
        bookingType: "spot",
        Status: "Active",
        incoterms: normalizedIncoterms,
      });

      return res.status(201).json({
        message: "Spot port route created successfully"
      });
    } catch (error) {
      next(error);
    }
  };





  public createContractPort = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { fromName, toName, noOfContainers, forwarderOrg } = req.body;

      if (!fromName || !toName || !noOfContainers || !Array.isArray(forwarderOrg) || !forwarderOrg.length) {
        return res.status(400).json({
          message: "fromName, toName, noOfContainers and forwarderOrg are required"
        });
      }

      const trimmedFrom = fromName.trim();
      const trimmedTo = toName.trim();

      const existing = await Port.findOne({
        fromName: trimmedFrom,
        toName: trimmedTo,
        bookingType: "contract",
      });

      if (existing) {
        return res.status(400).json({
          message: `Contract route from '${trimmedFrom}' to '${trimmedTo}' already exists`,
        });
      }

      const selectedForwarderNames = forwarderOrg.map((f: any) => f.org);

      const parties = await PartyMaster.find({
        organizationName: { $in: selectedForwarderNames },
        isContract: true,
        userType: "organization",
        partyType: "Forwarder",
        isActive: true,
        deleted: false,
        tradeLanes: {
          $elemMatch: {
            fromName: { $regex: new RegExp(`^${trimmedFrom}$`, "i") },
            toName: { $regex: new RegExp(`^${trimmedTo}$`, "i") },
            status: "active",
          }
        }
      });

      if (parties.length !== selectedForwarderNames.length) {
        return res.status(400).json({
          message: "One or more selected forwarders do not have this tradelane active"
        });
      }

      const forwarderOrgData = parties.map(p => ({
        org: p.organizationName,
        tradelaneStatus: "active",
      }));

      const incoterms = [
        ...new Set(
          parties.flatMap(p => Array.isArray(p.incoterms) ? p.incoterms : [])
        )
      ];

      await Port.create({
        fromName: trimmedFrom,
        toName: trimmedTo,
        forwarderOrg: forwarderOrgData,
        forwarders: forwarderOrgData.map(f => f.org),
        bookingType: "contract",
        Status: "Active",
        incoterms,
        noOfContainers,
      });

      return res.status(201).json({
        message: "Contract port route created successfully",
      });

    } catch (error) {
      next(error);
    }
  };



  public getIncotermsByForwarder = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const { forwarderOrg } = req.query;

      if (!forwarderOrg) {
        return res.status(400).json({
          message: "forwarderOrg is required",
        });
      }

      const selfReg = await SelfRegistration.findOne(
        {
          organizationId: String(forwarderOrg).trim(),
          isActive: true,
          deleted: false,
          activeStatus: "active",
        },
        {
          _id: 0,
          incoterms: 1,
        }
      );

      if (!selfReg || !Array.isArray(selfReg.incoterms)) {
        return res.status(404).json({
          message: "No incoterms found for this forwarder",
        });
      }

      return res.status(200).json(
        selfReg.incoterms,
      );
    } catch (error) {
      next(error);
    }
  };

  public getfromManageTradeLanes = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const parties = await PartyMaster.find(
        {
          showIn: "MANAGE_TRADELANE",
          isActive: true,
          deleted: false,
        },
        {
          organizationName: 1,
          tradeLanes: 1,
          activeStatus: 1,
          incoterms: 1,
        }
      ).lean();

      const enrichedTradeLanes = parties.flatMap((party: any) => {
        const forwarderStatus = party?.activeStatus
          ? String(party.activeStatus).charAt(0).toUpperCase() +
          String(party.activeStatus).slice(1).toLowerCase()
          : "Inactive";

        return (party.tradeLanes || []).map((lane: any) => ({
          fromName: lane.fromName,
          incoterms: party.incoterms || [],
        }));
      });

      return res.status(200).json(
        enrichedTradeLanes,
      );
    } catch (error) {
      next(error);
    }
  };

  public getToManageTradeLanes = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const { fromName } = req.params;

      if (!fromName) {
        return res.status(400).json({ status: false, message: "fromName is required" });
      }

      const parties = await PartyMaster.find(
        {
          showIn: "MANAGE_TRADELANE",
          isActive: true,
          deleted: false,
          "tradeLanes.fromName": fromName,
        },
        {
          organizationName: 1,
          tradeLanes: 1,
          incoterms: 1,
        }
      ).lean();

      const filteredTradeLanes = parties.flatMap((party: any) =>
        (party.tradeLanes || [])
          .filter((lane: any) => lane.fromName === fromName)
          .map((lane: any) => ({
            toName: lane.toName,
            incoterms: party.incoterms || [],
          }))
      );

      return res.status(200).json(
        filteredTradeLanes,
      );
    } catch (error) {
      next(error);
    }
  };






  public getSpotPorts = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const bookingType = 'spot';
      const ports = await Port.find({ bookingType }, { bookingType: 0 })
        .sort({ fromName: 1, toName: 1 })
        .lean();

      const enrichedPorts = await Promise.all(
        ports.map(async (port: any) => {
          const forwarderOrgWithStatus = await Promise.all(
            (port.forwarderOrg || []).map(async (f: any) => {
              const orgName = f.org;
              const party: any = await PartyMaster.findOne(
                { organizationName: orgName },
                { activeStatus: 1 }
              ).lean();

              const forwarderStatus = party?.activeStatus
                ? String(party.activeStatus).charAt(0).toUpperCase() +
                String(party.activeStatus).slice(1).toLowerCase()
                : 'Inactive';

              return { org: orgName, tradelaneStatus: f.tradelaneStatus, forwarderStatus };
            })
          );

          return {
            _id: port._id,
            fromName: port.fromName,
            toName: port.toName,
            forwarderOrg: forwarderOrgWithStatus,
            forwarders: port.forwarders || [],
            status: port.Status,
            statusComment: port.statusComment || null,
            incoterms: port.incoterms || [],
          };
        })
      );

      return res.status(200).json(enrichedPorts);
    } catch (error) {
      next(error);
    }
  };

  public getContractPorts = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const bookingType = 'contract';
      const ports = await Port.find({ bookingType }, { bookingType: 0 })
        .sort({ fromName: 1, toName: 1 })
        .lean();

      const enrichedPorts = await Promise.all(
        ports.map(async (port: any) => {
          const forwarderOrgWithStatus = await Promise.all(
            (port.forwarderOrg || []).map(async (f: any) => {
              const orgName = f.org;
              const party: any = await PartyMaster.findOne(
                { organizationName: orgName },
                { activeStatus: 1 }
              ).lean();

              const forwarderStatus = party?.activeStatus
                ? String(party.activeStatus).charAt(0).toUpperCase() +
                String(party.activeStatus).slice(1).toLowerCase()
                : 'Inactive';

              return { org: orgName, tradelaneStatus: f.tradelaneStatus, forwarderStatus };
            })
          );

          return {
            _id: port._id,
            fromName: port.fromName,
            toName: port.toName,
            forwarderOrg: forwarderOrgWithStatus,
            forwarders: port.forwarders || [],
            status: port.Status,
            statusComment: port.statusComment || null,
            incoterms: port.incoterms || [],
            noOfContainers: port.noOfContainers || null,
          };
        })
      );

      return res.status(200).json(enrichedPorts);
    } catch (error) {
      next(error);
    }
  };


  public updatePortStatus = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const { Status, statusComment } = req.body;

      if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).json({ message: 'Invalid Port ID' });
      }

      if (!['Active', 'Inactive'].includes(Status)) {
        return res.status(400).json({
          message: "Status must be either 'Active' or 'Inactive'",
        });
      }

      const updateData: any = { Status };
      if (statusComment) updateData.statusComment = statusComment;

      const updatedPort = await Port.findByIdAndUpdate(id, updateData, { new: true }).lean();

      if (!updatedPort) {
        return res.status(404).json({ message: 'Port not found' });
      }

      return res.status(200).json({
        message: `Port status updated to ${Status}`,
      });
    } catch (error) {
      next(error);
    }
  };

  public updatePort = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { fromName, toName, forwarders, forwarderOrg, bookingType, Status } = req.body;
      if (bookingType) {
        if (bookingType === 'spot') {
          if (!Array.isArray(forwarderOrg) || forwarderOrg.length < 1) {
            return res.status(400).json({
              message: 'For spot booking, forwarderOrg must be an array with at least one organization',
            });
          }
        }

        if (bookingType === 'contract') {
          if (Array.isArray(forwarderOrg)) {
            if (forwarderOrg.length !== 1) {
              return res.status(400).json({
                message: 'For contract booking, forwarderOrg must have exactly one organization',
              });
            }
          } else if (typeof forwarderOrg !== 'string') {
            return res.status(400).json({
              message: 'For contract booking, forwarderOrg must be a single organization',
            });
          }
        }
      }


      const normalizedForwarderOrg =
        bookingType === 'contract'
          ? Array.isArray(forwarderOrg)
            ? forwarderOrg
            : [forwarderOrg]
          : Array.isArray(forwarderOrg)
            ? forwarderOrg
            : [forwarderOrg];


      const updatedPort = await Port.findByIdAndUpdate(
        req.params.id,
        {
          ...(fromName && { fromName: fromName.trim() }),
          ...(toName && { toName: toName.trim() }),
          ...(forwarders && { forwarders }),
          ...(forwarderOrg && { forwarderOrg: normalizedForwarderOrg }),
          ...(bookingType && { bookingType }),
          ...(Status && { Status }),
        },
        { new: true },
      ).lean();

      if (!updatedPort) {
        return res.status(404).json({ message: 'Port not found' });
      }

      return res.status(200).json({
        message: 'Port updated successfully',
        data: {
          _id: updatedPort._id,
          fromName: updatedPort.fromName,
          toName: updatedPort.toName,
          forwarderOrg: updatedPort.forwarderOrg,
          forwarders: updatedPort.forwarders || [],
        },
      });
    } catch (error) {
      next(error);
    }
  };

  public deletePort = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const deletedPort = await Port.findByIdAndDelete(req.params.id);

      if (!deletedPort) {
        return res.status(404).json({ message: 'Port not found' });
      }

      return res.status(200).json({ message: 'Port deleted successfully' });
    } catch (error) {
      next(error);
    }
  };

  public getForwarderOrganizations = async (req: Request, res: Response, next: NextFunction) => {
    try {

      const session = this.securityContext.session(req);
      const organizationName = session?.getOrganizationName?.()?.trim();

      if (!organizationName) {
        return res.status(401).json({
          msg: 'Unauthorized: organizationName missing in token.',
        });
      }

      const orgIds = await SelfRegistration.aggregate([
        {
          $match: {
            operationsType: 'Forwarder',
            activeStatus: 'active',
            bookingType: 'contract',
            isContract: true,
            withShipper: true,
            linkedShipper: organizationName,
            deleted: false,
          },
        },
        {
          $group: {
            _id: '$organizationName',
          },
        },
        {
          $project: {
            _id: 0,
            organizationName: '$_id',
          },
        },
      ]);

      const result = orgIds.map(item => item.organizationName);

      return res.status(200).json(result);

    } catch (error) {
      console.error('Error in getForwarderOrganizations:', error);
      next(error);
    }
  };


  public getForwarderOrganizationsspot = async (req: Request, res: Response, next: NextFunction) => {
    try {

      const session = this.securityContext.session(req);
      const organizationName = session?.getOrganizationName?.();

      if (!organizationName) {
        return res.status(401).json({
          msg: 'Unauthorized: organizationName missing in token.',
        });
      }

      const orgIds = await PartyMaster.aggregate([
        {
          $match: {
            partyType: 'Forwarder',
            activeStatus: 'active',
            bookingType: { $in: ['spot', 'contract'] },
            deleted: false,
            withShipper: true,
            linkedShipper: organizationName.trim()
          },
        },
        {
          $sort: { date: -1 },
        },
        {
          $group: {
            _id: '$organizationName',
          },
        },
        {
          $project: {
            _id: 0,
            organizationName: '$_id',
          },
        },
      ]);

      const result = orgIds.map(item => item.organizationName);

      return res.status(200).json(result);

    } catch (error) {
      console.error('Error in getForwarderOrganizationsspot:', error);
      next(error);
    }
  };


  public getForwardersByOrganizationId = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { organizationId } = req.query;

      if (!organizationId) {
        return res.status(400).json({ status: false, msg: 'organizationId is required' });
      }
      const forwarders = await PartyMaster.find({ organizationId, activeStatus: 'active', deleted: false }, { _id: 0, organizationName: 1 })
        .sort({ creationDate: -1 })
        .lean();

      return res.status(200).json(forwarders);
    } catch (error) {
      next(error);
    }
  };

  public updateSpotTradelaneStatus = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const { forwarderName, tradelaneStatus } = req.body;

      if (!forwarderName || !tradelaneStatus) {
        return res.status(400).json({ message: "forwarderName and tradelaneStatus are required" });
      }

      const port = await Port.findOne({ _id: id, bookingType: "spot" });
      if (!port) return res.status(404).json({ message: "Spot tradelane not found" });


      port.forwarderOrg = port.forwarderOrg.map(f =>
        f.org === forwarderName ? { org: f.org, tradelaneStatus } : f
      ) as typeof port.forwarderOrg;

      await port.save();

      return res.status(200).json({
        message: "Tradelane status updated successfully",
        forwarderOrg: port.forwarderOrg,
      });
    } catch (error) {
      next(error);
    }
  };

  public updateContractTradelaneStatus = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { id } = req.params;
      const { forwarderName, tradelaneStatus } = req.body;

      if (!forwarderName || !tradelaneStatus) {
        return res.status(400).json({ message: "forwarderName and tradelaneStatus are required" });
      }

      const port = await Port.findOne({ _id: id, bookingType: "contract" });
      if (!port) return res.status(404).json({ message: "Contract tradelane not found" });

      port.forwarderOrg = port.forwarderOrg.map(f =>
        f.org === forwarderName ? { org: f.org, tradelaneStatus } : f
      ) as typeof port.forwarderOrg;

      await port.save();

      return res.status(200).json({
        message: "Tradelane status updated successfully",
        forwarderOrg: port.forwarderOrg,
      });
    } catch (error) {
      next(error);
    }
  };


}
