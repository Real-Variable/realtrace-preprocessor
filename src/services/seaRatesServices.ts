import { HttpException } from '../exceptions/HttpException';
import seaRatesRequestsModel from '../models/searates/requestModel';
import SeaRatesValidtions from '../validations/seaRatesRequestFormValidations';
import SendEmail from '../helpers/mail';
import xlsx from 'xlsx';

class SeaRatesService {
  public seaRatesRequestsModel = seaRatesRequestsModel;
  public seaRatesValidtions = new SeaRatesValidtions();
  public sendEmail = new SendEmail();

  public async createForm(formObj: any): Promise<any> {
    try {
      const valid: any = await this.seaRatesValidtions.formValidtion(formObj);
      if (!valid.status) throw new HttpException(500, valid.errors);
      const sendEmail = await this.sendEmail.sendMail(formObj);
      if (!sendEmail.status) throw new HttpException(500, 'Unable to send a mail');
      await this.seaRatesRequestsModel.create({ ...formObj, messageId: sendEmail.messageId });
      return { status: true };
    } catch (err) {
      console.log(err);
      throw new HttpException(500, err.message);
    }
  }
}

export default SeaRatesService;
