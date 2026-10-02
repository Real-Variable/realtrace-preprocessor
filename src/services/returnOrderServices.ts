import { HttpException } from '../exceptions/HttpException';
import { FileUpload } from '../interfaces/fileuploads.interface';
import { isEmpty } from '../utils/util';
import xlsx from 'xlsx';
import { validate } from 'class-validator';
import partyMasterModel from '../models/partyMasterModel';
import ReturnOrderValidation from '../validations/returnOrderValidations';

class ReturnOrderService {
  public partyMasterModel = partyMasterModel;
  public returnOrderValidation = new ReturnOrderValidation();

  public returnOrder = async (path: any, fileUpload: any, session: any) => {
    const uploadPath = path;
    const fileData = fileUpload;
    const sessionData = session;
    const userName = sessionData.getUsername();

    try {
      const file = xlsx.readFile(uploadPath, { type: 'binary', cellDates: true });
      const sheetNames = file.SheetNames;
      sheetNames.length = 1;
      const totalSheets = sheetNames.length;
      const parsedData: any = [];
      for (let i = 0; i < totalSheets; i++) {
        const tempData = xlsx.utils.sheet_to_json(file.Sheets[sheetNames[i]]);
        parsedData.push(...tempData);
      }
      // console.log('parsedData', parsedData);
      const FormatedJson = [];
      let found = false;
      for (let i = 0; i < parsedData.length; i++) {
        let index: any;
        for (let k = 0; k < FormatedJson.length; k++) {
          if (FormatedJson[k]['returnNumber'] === parsedData[i]['Return#']) {
            index = k;
          }
        }
        let foundKeyValue: any;
        for (const key in FormatedJson[index]) {
          if (key === 'returnNumber') {
            foundKeyValue = FormatedJson[index][key];
          }
        }
        if (foundKeyValue !== parsedData[i]['Return#']) {
          for (let j = 0; j < parsedData.length; j++) {
            if (!found) {
              if (parsedData[i]['Return#'] === parsedData[j]['Return#']) {
                const tempObj = {
                  supplierId: parsedData[i]['Supplier ID'] ? parsedData[i]['Supplier ID'] : '',
                  supplierName: parsedData[i]['Supplier Name'] ? parsedData[i]['Supplier Name'] : '',
                  shipToAddress: parsedData[i]['Ship To Address'] ? parsedData[i]['Ship To Address'] : '',
                  returnDate: parsedData[i]['Return Date'] ? new Date(parsedData[i]['Return Date']).toISOString().slice(0, 10) : '',
                  returnNumber: parsedData[i]['Return#'] ? parsedData[i]['Return#'] : '',
                  returnVersionNumber: parsedData[i]['Return Version #'] ? parsedData[i]['Return Version #'] : '',
                  withInvoice: parsedData[i]['With Invoice (Yes/No)'] ? parsedData[i]['With Invoice (Yes/No)'] : '',
                  invoiceNumber: parsedData[i]['Invoice #'] ? parsedData[i]['Invoice #'] : '',
                  InvoiceDate: parsedData[i]['Invoice Date'] ? new Date(parsedData[i]['Invoice Date']).toISOString().slice(0, 10) : '',

                  lines: [
                    {
                      lineNumber: parsedData[i]['Line #'] ? parsedData[i]['Line #'] : '',
                      partType: parsedData[i]['Part Type'] ? parsedData[i]['Part Type'] : '',
                      category: parsedData[i]['Category'] ? parsedData[i]['Category'] : '',
                      partId: parsedData[i]['Part ID'] ? parsedData[i]['Part ID'] : '',
                      partDescription: parsedData[i]['Part Description'] ? parsedData[i]['Part Description'] : '',
                      QTY: parsedData[i]['QTY'] ? parsedData[i]['QTY'] : '',
                      primaryUOM: parsedData[i]['Primary UOM'] ? parsedData[i]['Primary UOM'] : '',
                      secondaryUOM: parsedData[i]['Secondary UOM'] ? parsedData[i]['Secondary UOM'] : '',
                      cancelStatus: parsedData[i]['Cancel Status'] ? parsedData[i]['Cancel Status'] : '',
                      shippedBySelf: parsedData[i]['Shipped By Self'] ? parsedData[i]['Shipped By Self'] : '',
                    },
                  ],
                };
                FormatedJson.push(tempObj);
                found = true;
              }
            }

            if (parsedData.length == j + 1) {
              found = false;
            }
          }
        } else {
          const tempObj2 = {
            lineNumber: parsedData[i]['Line #'] ? parsedData[i]['Line #'] : '',
            partType: parsedData[i]['Part Type'] ? parsedData[i]['Part Type'] : '',
            category: parsedData[i]['Category'] ? parsedData[i]['Category'] : '',
            partId: parsedData[i]['Part ID'] ? parsedData[i]['Part ID'] : '',
            partDescription: parsedData[i]['Part Description'] ? parsedData[i]['Part Description'] : '',
            QTY: parsedData[i]['QTY'] ? parsedData[i]['QTY'] : '',
            primaryUOM: parsedData[i]['Primary UOM'] ? parsedData[i]['Primary UOM'] : '',
            secondaryUOM: parsedData[i]['Secondary UOM'] ? parsedData[i]['Secondary UOM'] : '',
            cancelStatus: parsedData[i]['Cancel Status'] ? parsedData[i]['Cancel Status'] : '',
            shippedBySelf: parsedData[i]['Shipped By Self'] ? parsedData[i]['Shipped By Self'] : '',
          };
          FormatedJson[index]['lines'].push(tempObj2);
        }
      }
      const checkErrors = FormatedJson.map(async (obj: any) => {
        const valid: any = await this.returnOrderValidation.returnOrderValidation(obj, session);
        if (!valid.status) {
          //checking for header validations first then line validations
          const linesCheck = obj.lines.map(async (item: any) => {
            const linesValid: any = await this.returnOrderValidation.returnOrderLinesValidation(item);

            if (!linesValid.status) {
              (item['preCheckValidationMessage'] = linesValid['errorData']), (item['preCheckValidationStatus'] = false);
              obj['preCheckValidationStatus'] = false;
            } else {
              (item['preCheckValidationMessage'] = linesValid['errorData']), (item['preCheckValidationStatus'] = true);
            }
            return item;
          });
          const onlyLinesData = await Promise.all(linesCheck);
          (obj['preCheckValidationMessage'] = valid['errorData']), (obj['preCheckValidationStatus'] = false);
        } else {
          //if no errors update all lines validation status to true
          const linesCheck = obj.lines.map(async (item: any) => {
            (item['preCheckValidationMessage'] = ['Valid']), (item['preCheckValidationStatus'] = true);
            return item;
          });
          (obj['preCheckValidationMessage'] = valid['errorData']), (obj['preCheckValidationStatus'] = true);
        }
        return obj;
      });
      const finalData = await Promise.all(checkErrors);
      return { finalData: finalData, file: fileData };
    } catch (err) {
      console.log(err);
      throw new HttpException(500, err.message);
    }
  };

  public returnOrderUploadSubmit = async (validateData: any, fileData: any, session: any) => {
    const data = validateData;
    const file = fileData;
    const sessionData = session;
    console.log('data', data);
    try {
      const check = data.map(async (obj: any) => {
        //if any validations needs to be done, here it comes
        //await validation
        return obj;
      });
      const finalData: any = await Promise.all(check);
      return finalData;
    } catch (err) {
      console.log(err);
      throw new HttpException(500, err.message);
    }
  };
}

export default ReturnOrderService;
