import cron from 'node-cron';
import PartyMaster from '../models/shipmentModel/PartyMaster';
import SelfRegistration from '../models/shipmentModel/selfRegistration';
import Port from '../models/shipmentModel/ForwarderMaster';

function stripToUTC(date: Date): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

export const initScheduledJobs = () => {
  cron
    .schedule('*/10 * * * *', async () => {
      await updateForwarderStatuses();
      console.log('⏱️ Forwarder cron executed at', new Date().toISOString());
    })
    .start();
};

async function updateForwarderStatuses() {
  try {
    const today = stripToUTC(new Date());

    const forwarders = await PartyMaster.find({
      partyType: 'Forwarder',
      deleted: false,
      isContract: true,
    });

    const partyBulkOps: any[] = [];
    const selfBulkOps: any[] = [];

    const inactiveForwarders: string[] = [];
    const activeForwarders: string[] = [];

    for (const doc of forwarders) {
      if (!doc.contractStartDate || !doc.contractEndDate) continue;

      const start = stripToUTC(new Date(doc.contractStartDate));
      const end = stripToUTC(new Date(doc.contractEndDate));

      if (isNaN(start.getTime()) || isNaN(end.getTime())) continue;

     
      const isActive = today >= start && today <= end;
      const activeStatus = isActive ? 'active' : 'inactive';

      const orgId = doc.organizationId;
      const partyUpdate: any = { isActive, activeStatus };

      if (Array.isArray(doc.tradeLanes) && doc.tradeLanes.length) {
        partyUpdate['tradeLanes.$[].status'] = activeStatus;
      }

      partyBulkOps.push({
        updateOne: {
          filter: { organizationId: orgId },
          update: { $set: partyUpdate },
        },
      });
      selfBulkOps.push({
        updateOne: {
          filter: { organizationId: orgId },
          update: { $set: { isActive, activeStatus } },
        },
      });

      if (isActive) activeForwarders.push(orgId);
      else inactiveForwarders.push(orgId);
    }

    if (partyBulkOps.length) await PartyMaster.bulkWrite(partyBulkOps);
    if (selfBulkOps.length) await SelfRegistration.bulkWrite(selfBulkOps);

    if (inactiveForwarders.length) {
      await Port.updateMany(
        { 'forwarderOrg.org': { $in: inactiveForwarders } },
        { $set: { 'forwarderOrg.$[f].tradelaneStatus': 'inactive' } },
        { arrayFilters: [{ 'f.org': { $in: inactiveForwarders } }] },
      );
    }

    if (activeForwarders.length) {
      await Port.updateMany(
        { 'forwarderOrg.org': { $in: activeForwarders } },
        { $set: { 'forwarderOrg.$[f].tradelaneStatus': 'active' } },
        { arrayFilters: [{ 'f.org': { $in: activeForwarders } }] },
      );
    }

    console.log('Forwarder + TradeLane statuses synced successfully');
  } catch (error) {
    console.error('Error in updateForwarderStatuses:', error);
  }
}
