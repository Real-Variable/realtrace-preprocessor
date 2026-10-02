import fs from 'fs';

let pdfParse: typeof import('pdf-parse') | null = null;
try {
  pdfParse = require('pdf-parse');
  console.log('PDF parsing is enabled.');
} catch (err) {
  console.error('⚠ pdf-parse module is missing. PDF parsing will be disabled.');
}


export const extractTextFromPDF = async (
  filePath: string
): Promise<{ text: string; stats: fs.Stats }> => {
  const buffer = fs.readFileSync(filePath);
  const stats = fs.statSync(filePath);

  if (!pdfParse) {
    throw new Error('PDF parsing module not available');
  }

  try {
    const data = await pdfParse(buffer).catch(async err => {
      console.warn(`⚠ PDF parsing failed: ${err.message}`);
      // Attempt to salvage text even with damaged XRef
      const { execSync } = require('child_process');
      const tmp = filePath + '.fixed.pdf';
      try {
        execSync(`qpdf --repair ${filePath} ${tmp}`);
        console.log(`✅ Repaired PDF written to ${tmp}`);
        return await pdfParse(fs.readFileSync(tmp));
      } catch (repairErr) {
        console.warn(`⚠ Repair failed: ${repairErr.message}`);
        throw err; // rethrow original
      }
    });

    if (!data.text || data.text.trim().length < 20) {
      console.warn('⚠ PDF has little or no readable text');
    }
    return { text: data.text || '', stats };
  } catch (error: any) {
    // Loosen: instead of throwing, return empty text so rest of pipeline can continue
    return { text: '', stats };
  }
};


export const isLikelyEmptyText = (text: string): boolean => {
  return !text || text.trim().length < 20;
};

const extractInvoiceNoFromText = (raw: string): string => {
  const line = raw.split('\n').find(line => /Invoice No\./i.test(line));
  if (!line) return '';
  const afterLabel = line.split(':')[1] || '';
  const match = afterLabel.match(/([A-Z]{2}-[A-Z]+-\d{4}-\d{4})/i);
  return match ? match[1].trim() : '';
};

const parseInvoiceNoParts = (invoiceNo: string) => {
  const regex = /^([A-Z]{2})-([A-Z]{2})-(\d{4})-(\d{4})$/;
  const match = invoiceNo.match(regex);
  if (!match) return null;

  return {
    prefix: match[1],
    type: match[2],
    year: match[3],
    number: match[4],
  };
};

export const areInvoiceNumbersMatching = (
  invoiceNo1: string,
  invoiceNo2: string
): boolean => {
  const a = parseInvoiceNoParts(invoiceNo1);
  const b = parseInvoiceNoParts(invoiceNo2);

  if (!a || !b) return false;

  return a.prefix === b.prefix && a.year === b.year && a.number === b.number;
};

export const parsePacklistText = (raw: string): Record<string, any> => {
  const text = raw
    .replace(/\u00A0/g, ' ') // non-breaking spaces
    .replace(/\s+/g, ' ')
    .trim();

  const getMatch = (regex: RegExp) => {
    const match = text.match(regex);
    if (!match) return '';
    return match[1].trim().replace(/,/g, ''); // remove commas for numbers
  };

  return {
    invoiceNo: getMatch(/Invoice\s*No\.?:\s*([^\n]+)/i),
    totalPackages: getMatch(/Total\s+Packages\s*:\s*([\d,]+)/i),
    totalGrossWeight: getMatch(/Total\s+Gross\s+Weight\s*:\s*([\d.,]+)\s*(?:k[gG]|K[Gg])/i),
    totalNetWeight: getMatch(/Total\s+Net\s+Weight\s*:\s*([\d.,]+)\s*(?:k[gG]|K[Gg])/i),
    volume: getMatch(/Volume\s*:\s*(?:approx\.?\s*)?([\d.,]+\s*(?:m³|cbm))/i),
  };
};





export const parseInvoiceText = (raw: string): Record<string, any> => {
  const getMatch = (regex: RegExp) => {
    const match = raw.match(regex);
    return match ? match[1].trim() : '';
  };

  return {
    type: 'invoice',
    invoiceNo: extractInvoiceNoFromText(raw),
    date: getMatch(/Date:\s*(\w+ \d{1,2}, \d{4})/i),
    currency: getMatch(/Currency:\s*(\w+)/i),
  };
};

export const hasAllPatterns = (text: string, patterns: string[]): boolean => {
  return patterns.every(pattern => new RegExp(pattern, 'i').test(text));
};

export const invoiceRequiredPatterns = [
  'PROFORMA INVOICE',
  'Invoice No\\.',
  'Currency',
  'Seller \\(Exporter\\)',
  'Buyer \\(Importer\\)',
];

export const packlistRequiredPatterns = [
  'PACKING LIST',
  'Invoice No\\.',
  'Shipper \\(Exporter\\)',
  'Consignee \\(Importer\\)',
  'Total Gross Weight',
  'Total Net Weight',
];
