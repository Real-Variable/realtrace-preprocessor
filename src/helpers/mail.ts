import nodemailer from 'nodemailer';
import { HttpException } from '../exceptions/HttpException';
require('dotenv').config();

class SendEmail {
  constructor() {}

  async sendMail(form: any): Promise<any> {
    try {
      // Create a transporter object using SMTP transport
      const transporter: any = nodemailer.createTransport({
        host: 'smtp.gmail.com',
        port: 587,
        secure: false,
        auth: {
          user: process.env.SMTP_EMAIL,
          pass: process.env.SMTP_PASSWORD,
        },
      });

      // Define the mail options
      const mailOptions = {
        from: '"Real Trace" rvrt@gmail.com', // sender address
        to: 'odegaard.iconic@gmail.com',
        subject: 'Email From Real Trace',
        text: 'Request for sea rates?', // plain text body
        html: `<b>Received sea rates request from -  ${form.email}</b><br>
                  <b>Name - ${form.name}</b><br>
                  <b>Phone Number - ${form.phoneNumber}</b><br>
                  <b>Product - ${form.product}</b><br>
                  <b>Description - ${form.description}</b><br>
                  <b>Transportation By - ${form.transportationBy}</b><br>
                  <b>Origin Of Shipment - ${form.originOfShipment}</b><br>
                  <b>Destination Of Shipment - ${form.destinationOfShipment}</b><br>
                  <b>Ready To Load On - ${form.readyToLoad}</b><br>
                  <b>Type Of Shipment - ${form.typeOfShipment}</b><br>
                  <b>Type Of Container - ${form.typeOfContainer}</b><br>
                  <b>Weight - ${form.weight}</b><br>
                  <b>Volume - ${form.volume}</b><br>
                  <b>Weight Units - ${form.weightUnits}</b><br>
                  <b>Volume Units - ${form.volumeUnits}</b><br>
                  `, // html body
      };

      // Send the email
      const info = await transporter.sendMail(mailOptions);
      if (!info.messageId) return { status: false };
      return { status: true, messageId: info.messageId };
    } catch (err) {
      console.error(err);
      throw new HttpException(500, 'Internal server error');
    }
  }
}
export default SendEmail;
