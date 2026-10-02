import xlsx from 'xlsx';

export class ExcelParserService {
  static parseExcel(buffer: Buffer): any[] {
    const workbook = xlsx.read(buffer);
    const sheetName = workbook.SheetNames[0];
    return xlsx.utils.sheet_to_json(workbook.Sheets[sheetName]);
  }
}
