import { Request, Response, NextFunction } from 'express';
import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT),
    secure: false,
    auth: {
        user: process.env.SMTP_EMAIL_DHL,
        pass: process.env.SMTP_PASSWORD_DHL
    }
});

class DHLTurkeyWebhookController {

    public dhlTimestampWebhook = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {

        try {

            const { timestampNotification } = req.body;

            if (!timestampNotification) {
                return res.status(400).json({
                    success: false,
                    msg: "timestampNotification is required"
                });
            }

            const {
                shipmentID,
                housebillNumber,
                timestampCode,
                timestampDescription,
                timestampDateTime,
                notificationID,
                shipmentTrackingURL
            } = timestampNotification;

            if (
                !shipmentID ||
                !housebillNumber ||
                !timestampCode ||
                !timestampDateTime ||
                !notificationID
            ) {
                return res.status(400).json({
                    success: false,
                    msg: "shipmentID, housebillNumber, timestampCode, timestampDateTime and notificationID are required"
                });
            }

            console.log("DHL Timestamp Webhook Received");

            console.log(JSON.stringify(timestampNotification, null, 2));

            // alert mail to yourself
            await transporter.sendMail({
                from: process.env.SMTP_EMAIL_DHL,
                to: process.env.SMTP_EMAIL_DHL,
                subject: `DHL Webhook Received - ${timestampCode}`,
                html: `
                    <h3>DHL Timestamp Notification Received</h3>

                    <p><b>Shipment ID:</b> ${shipmentID}</p>

                    <p><b>Housebill Number:</b> ${housebillNumber}</p>

                    <p><b>Timestamp Code:</b> ${timestampCode}</p>

                    <p><b>Description:</b> ${timestampDescription}</p>

                    <p><b>Timestamp Date:</b> ${timestampDateTime}</p>

                    <p><b>Notification ID:</b> ${notificationID}</p>

                    <p><b>Tracking URL:</b> ${shipmentTrackingURL}</p>
                `
            });

            return res.status(200).json({
                success: true,
                msg: "Webhook received successfully"
            });

        } catch (error) {

            console.error("DHL Webhook Error", error);

            next(error);

        }

    }

}

export default new DHLTurkeyWebhookController();