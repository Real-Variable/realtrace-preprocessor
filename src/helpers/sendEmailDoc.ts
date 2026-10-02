import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
import PartyMaster from '../models/shipmentModel/PartyMaster';
import ShipmentBooking from '../models/shipmentModel/ShipmentBooking';
import { HttpException } from '../exceptions/HttpException';
import { SecurityContext, Session } from '../security/SecurityContext';

dotenv.config();

interface IPartyMaster {
  organizationName?: string;
  organizationId?: string;
  partyEmail?: string;
  partyName?: string;
  [key: string]: any;
}

class SendEmail {
  constructor() {}

  public async sendDocumentUploadNotification(shipmentId: string, req: any) {
    try {
      // Extract user session from token
      const securityContext = new SecurityContext();
      const session: Session | undefined = securityContext.session(req);
      if (!session) throw new HttpException(401, 'Unauthorized: No session available');

      const shipperName = session.getFullName();
      const shipperEmail = session.getUserId();
      const organizationName = session.getOrganizationName();
      const organizationId = session.getOrganizationId();

      // Fetch shipment details
      const shipment = await ShipmentBooking.findById(shipmentId).lean();
      if (!shipment) throw new HttpException(404, 'Shipment not found');

      const { forwarderOrganisationName, fromName, to } = shipment;

      // Ensure forwarders array
      const forwarders: string[] = Array.isArray(forwarderOrganisationName)
        ? forwarderOrganisationName
        : [forwarderOrganisationName];

      if (!forwarders.length) throw new HttpException(400, 'Forwarder organization not provided');

      // Send email to each forwarder
      for (const forwarderOrgName of forwarders) {
        const forwarder = await PartyMaster.findOne({
          $or: [{ organizationName: forwarderOrgName }, { organizationId: forwarderOrgName }],
        }).lean<IPartyMaster>();

        if (!forwarder || !forwarder.partyEmail) {
          throw new HttpException(404, `Forwarder email not found for ${forwarderOrgName}`);
        }

        const forwarderEmail = forwarder.partyEmail;
        const forwarderName = forwarder.partyName || forwarderOrgName;

        // Configure SMTP transporter
        const transporter = nodemailer.createTransport({
          host: 'smtp.gmail.com',
          port: 587,
          secure: false,
          auth: {
            user: process.env.SMTP_EMAIL,
            pass: process.env.SMTP_PASSWORD,
          },
        });

        // Compose HTML email
        const mailOptions = {
          from: `"RealTrace Alerts" <${process.env.SMTP_EMAIL}>`,
          to: forwarderEmail,
          subject: `New Shipment Documents Uploaded by ${shipperName}`,
          html: `
<div style="font-family:'Segoe UI',Roboto,Arial,sans-serif;max-width:600px;margin:auto;background:#ffffff;border-radius:10px;border:1px solid #e5e8ef;overflow:hidden;">
  <div style="background:#004aad;padding:25px;text-align:center;">
    <img src="https://api.ext.uat-realtrace.realware.tech/qrImage/RT-Logo.png" alt="RealTrace Logo" height="60" style="margin-bottom:10px;">
    <h2 style="color:#fff;margin:0;font-weight:500;">New Documents Uploaded</h2>
  </div>
  <div style="padding:25px;">
    <p style="font-size:16px;color:#333;">Dear <strong>${forwarderName}</strong>,</p>
    <p style="font-size:15px;color:#555;line-height:1.6;">
      The shipper <strong>${shipperName}</strong> has uploaded new shipment documents of <strong>Packlist</strong> and <strong>Invoice</strong> 
      for the route <strong>${fromName}</strong> → <strong>${to}</strong>.
    </p>
    <p style="font-size:14px;color:#666;">Please log in to RealTrace to review these documents.</p>
    <div style="text-align:center;margin:25px 0;">
      <a href="https://emissions.realtrace.realware.app/#/login" style="background:#004aad;color:#fff;text-decoration:none;padding:10px 20px;border-radius:6px;font-size:15px;display:inline-block;">Go to Dashboard</a>
    </div>
    <hr style="border:none;border-top:1px solid #e0e4eb;margin:25px 0;">
    <p style="font-size:13px;color:#999;text-align:center;">
      This is an automated message from RealTrace. Please do not reply.
    </p>
  </div>
  <div style="background:#f0f2f5;padding:15px;text-align:center;font-size:13px;color:#777;">
    Powered by <a href="https://realvariable.com" target="_blank" style="color:#004aad;text-decoration:none;">Real Variable</a>
  </div>
</div>
          `,
        };

        // Send email
        const info = await transporter.sendMail(mailOptions);
        if (!info.messageId) throw new HttpException(500, 'Failed to send email');
      }

      return { status: true, message: 'Emails sent successfully' };
    } catch (err: any) {
      console.error('Document Upload Email Error:', err);
      throw new HttpException(err.status || 500, err.message || 'Email sending failed');
    }
  }
}

export default new SendEmail();
