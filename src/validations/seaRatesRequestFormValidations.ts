import { HttpException } from '../exceptions/HttpException'
import { Validator } from 'node-input-validator';

class SeaRatesValidtions {
  public formValidtion = async (body: any): Promise<any> => {
      return new Promise(async (resolve, reject) => {
        try{
        const v = new Validator(body, {
          product: 'required',
          phoneNumber: 'required|phoneNumber',
          name:'required',
          email: 'required|email',
        });
        const matched = await v.check();
       let errorData= []
        if (!matched) {
          Object.values(v.errors).forEach((val: any) => {
              errorData.push(`${val.message}`);
          });
          resolve({ status: false, errors: errorData});
        } else {
          resolve({ status: true });
        }
      }catch(err){
        console.log(err);
        reject(new HttpException(500, err.message));
      }
      });
  };
}

export default SeaRatesValidtions;