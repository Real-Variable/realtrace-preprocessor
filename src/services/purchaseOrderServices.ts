import { HttpException } from '../exceptions/HttpException';
import { isEmpty } from '../utils/util';
import xlsx from 'xlsx';
import { validate } from 'class-validator';
import PurchaseOrderValidtion from '../validations/purchaseOrderValidations';

class PurchaseOrderService {
  public purchaseOrderValidtion = new PurchaseOrderValidtion();

  public purchaseOrder = async (path: any, fileUpload: any, session: any) => {
    const uploadPath = path;
    const fileData = fileUpload;
    const sessionData = session;
    const userName = sessionData.getUsername();

    try {
      const file = xlsx.readFile(uploadPath, { type: 'binary', cellDates: true });
      const sheetNames = file.SheetNames;
      sheetNames.length = 1;
      const totalSheets = sheetNames.length;
      const parsedData = [];
      for (let i = 0; i < totalSheets; i++) {
        const tempData = xlsx.utils.sheet_to_json(file.Sheets[sheetNames[i]]);
        parsedData.push(...tempData);
      }
      const FormatedJson = [];
      let found = false;
      for (let i = 0; i < parsedData.length; i++) {
        let index: any;
        for (let k = 0; k < FormatedJson.length; k++) {
          if (FormatedJson[k]['purchaseOrderNumber'] === parsedData[i]['PO#']) {
            index = k;
          }
        }
        let foundKeyValue: any;
        for (const key in FormatedJson[index]) {
          if (key === 'purchaseOrderNumber') {
            foundKeyValue = FormatedJson[index][key];
          }
        }
        if (foundKeyValue !== parsedData[i]['PO#']) {
          for (let j = 0; j < parsedData.length; j++) {
            if (!found) {
              if (parsedData[i]['PO#'] === parsedData[j]['PO#']) {
                const tempObj = {
                  purchaseOrderNumber: parsedData[i]['PO#'] ? parsedData[i]['PO#'] : '',
                  purchaseOrderDate: parsedData[i]['PO Date'] ? new Date(parsedData[i]['PO Date']).toISOString().slice(0, 10) : '',
                  supplierId: parsedData[i]['Supplier ID'] ? parsedData[i]['Supplier ID'] : '',
                  supplierName: parsedData[i]['Supplier Name'] ? parsedData[i]['Supplier Name'] : '',
                  shipToAddress: parsedData[i]['Ship To Address'] ? parsedData[i]['Ship To Address'] : '',
                  purchaseOrderVersion: parsedData[i]['PO Version #'] ? parsedData[i]['PO Version #'] : '0',
                  shippedBySelf: parsedData[i]['Shipped By Self'] ? parsedData[i]['Shipped By Self'] : '',
                  lines: [
                    {
                      number: parsedData[i]['Line #'] ? parsedData[i]['Line #'] : '',
                      shipmentNumber: parsedData[i]['Shipment Line #'] ? parsedData[i]['Shipment Line #'] : '',
                      partType: parsedData[i]['Part Type'] ? parsedData[i]['Part Type'] : '',
                      category: parsedData[i]['Category'] ? parsedData[i]['Category'] : '',
                      partId: parsedData[i]['Part ID'] ? parsedData[i]['Part ID'] : '',
                      partDescription: parsedData[i]['Part Description'] ? parsedData[i]['Part Description'] : '',
                      quantity: parsedData[i]['QTY'] ? parsedData[i]['QTY'] : '',
                      primaryUom: parsedData[i]['Primary UOM'] ? parsedData[i]['Primary UOM'] : '',
                      secondaryUom: parsedData[i]['Secondary UOM'] ? parsedData[i]['Secondary UOM'] : '',
                      needByDate: parsedData[i]['Need By Date'] ? new Date(parsedData[i]['Need By Date']).toISOString().slice(0, 10) : '',
                      cancelStatus: parsedData[i]['Cancel Status'] ? parsedData[i]['Cancel Status'] : '',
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
            number: parsedData[i]['Line #'] ? parsedData[i]['Line #'] : '',
            shipmentNumber: parsedData[i]['Shipment Line #'] ? parsedData[i]['Shipment Line #'] : '',
            partType: parsedData[i]['Part Type'] ? parsedData[i]['Part Type'] : '',
            category: parsedData[i]['Category'] ? parsedData[i]['Category'] : '',
            partId: parsedData[i]['Part ID'] ? parsedData[i]['Part ID'] : '',
            partDescription: parsedData[i]['Part Description'] ? parsedData[i]['Part Description'] : '',
            quantity: parsedData[i]['QTY'] ? parsedData[i]['QTY'] : '',
            primaryUom: parsedData[i]['Primary UOM'] ? parsedData[i]['Primary UOM'] : '',
            secondaryUom: parsedData[i]['Secondary UOM'] ? parsedData[i]['Secondary UOM'] : '',
            needByDate: parsedData[i]['Need By Date'] ? new Date(parsedData[i]['Need By Date']).toISOString().slice(0, 10) : '',
            cancelStatus: parsedData[i]['Cancel Status'] ? parsedData[i]['Cancel Status'] : '',
          };
          FormatedJson[index]['lines'].push(tempObj2);
        }
      }
      const checkErrors = FormatedJson.map(async (obj: any) => {
        const valid: any = await this.purchaseOrderValidtion.purchaseOrderValidtion(obj, session);
        if (!valid.status) {
          //checking for header validations first then line validations
          const linesCheck = obj.lines.map(async (item: any) => {
            const linesValid: any = await this.purchaseOrderValidtion.poLinesValidation(item);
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

  public purchaseOrderSubmit = async (validateData: any, fileData: any, session: any) => {
    const data = validateData;
    const file = fileData;
    const sessionData = session;

    try {
      const check = data.map(async (obj: any) => {
        const valid: any = await this.purchaseOrderValidtion.purchaseOrderAndVersionValidatioin(obj, session);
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

export default PurchaseOrderService;
