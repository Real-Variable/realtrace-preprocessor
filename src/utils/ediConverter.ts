import fs from "fs";

export interface EdiJson {
  [key: string]: string[][] | string[];
}

export function convertEDIFACTtoJSON(filePath: string): {
  ediJson: EdiJson;
  ediRaw: string;
} {
  const ediRaw = fs.readFileSync(filePath, "utf8");

  const lines = ediRaw
    .split(/\n|\r/)
    .map(line => line.trim())
    .filter(Boolean);

  const ediJson: EdiJson = {};

  for (const line of lines) {
    const cleanLine = line.replace("'", "");
    const [segmentTag, ...data] = cleanLine.split("+");

    if (!ediJson[segmentTag]) {
      ediJson[segmentTag] = [];
    }

    if (
      ["DTM", "NAD", "LIN", "QTY", "RFF", "INV", "IMD", "LOC"].includes(
        segmentTag
      )
    ) {
      (ediJson[segmentTag] as string[][]).push(data);
    } else {
      ediJson[segmentTag] = data;
    }
  }

  return { ediJson, ediRaw };
}