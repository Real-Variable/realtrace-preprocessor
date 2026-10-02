import { Validator } from 'node-input-validator';

class DocumentValidtion {
  public documentValidtion = async (body: any, session: any) => {
    return new Promise(async (resolve, reject) => {
      const v = new Validator(body, {
        documentAgainstId: 'required',
        documentTypeId: 'required',
        documentReference: 'required',
        uploadedUserRole: 'required',
      });
      const matched = await v.check();
      if (!matched) {
        resolve({ status: false, msg: v.errors });
      } else {
        resolve({ status: true });
      }
    });
  };
}

export default DocumentValidtion;
