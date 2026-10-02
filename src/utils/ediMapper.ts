import { EdiJson } from "./ediConverter";

export interface InventoryRecord {
  report_date: string | null;
  warehouse_name: string | null;
  buyer: string | null;
  supplier: string | null;
  supplier_code?: string | null;
  supplier_group?: string | null;
  product_id: string | null;
  product_description: string | null;
  opening_quantity: number;
  closing_quantity: number;
  total_transfer_quantity: number;
  total_delivered_quantity: number;
  total_other_quantity: number;
}

function formatDate(ediDate: string) {
  if (!ediDate || ediDate.length < 6) return null;
  return `20${ediDate.slice(0, 2)}-${ediDate.slice(2, 4)}-${ediDate.slice(4, 6)}`;
}

export function convertEdiJsonToRealTrace(ediJson: any, ediRaw: string) {
  const productMap = new Map<string, InventoryRecord>();

  let report_date: string | null = null;
  let warehouse_name: string | null = null;
  let buyer: string | null = null;
  let supplier: string | null = null;
  let supplier_code: string | null = null;
  let supplier_group: string | null = null;

  if (ediJson?.DTM) {
    for (const d of ediJson.DTM) {
      const [code, value] = d[0]?.split(":") || [];
      if (code === "182" && value) {
        report_date = formatDate(value);
        break;
      }
    }
  }

  ediJson?.NAD?.forEach((nad: any) => {
    if (nad?.[0] === "BY") {
      buyer = nad?.[1]?.trim() || null;
      warehouse_name = buyer;
    }

    if (nad?.[0] === "SU") {
      const values = nad.slice(1).filter(Boolean).map((v: string) => v.trim());

      supplier_code = values[0] || null;
      supplier = values[values.length - 1] || null;

      const u = supplier?.toUpperCase() || "";
      if (u.includes("SEAT")) supplier_group = "SEAT";
      else if (u.includes("VW")) supplier_group = "VW";
    }
  });

  const segments = ediRaw.split("'").map(s => s.trim()).filter(Boolean);

  let currentProductId: string | null = null;
  let currentMovement: "TRANSFER" | "ENTREGA" | "OTHER" | null = null;

  for (const segment of segments) {
    const parts = segment.split("+");
    const tag = parts[0];

    if (tag === "LIN") {
      currentProductId = parts[3] || parts[2] || null;

      if (currentProductId && !productMap.has(currentProductId)) {
        productMap.set(currentProductId, {
          report_date,
          warehouse_name,
          buyer,
          supplier,
          supplier_code,
          supplier_group,
          product_id: currentProductId,
          product_description: null,
          opening_quantity: 0,
          closing_quantity: 0,
          total_transfer_quantity: 0,
          total_delivered_quantity: 0,
          total_other_quantity: 0
        });
      }

      currentMovement = null;
      continue;
    }

    if (!currentProductId) continue;

    const record = productMap.get(currentProductId);
    if (!record) continue;

    if (tag === "IMD") {
      record.product_description = parts
        .slice(1)
        .join(" ")
        .replace(/:+/g, " ")
        .trim();
    }

    if (tag === "INV") {
      const text = segment.toUpperCase();

      if (text.includes("TRANSFER")) currentMovement = "TRANSFER";
      else if (text.includes("ENTREGA")) currentMovement = "ENTREGA";
      else currentMovement = "OTHER";
    }

    if (tag === "QTY") {
      const [code, valueRaw] = (parts[1] || "").split(":");
      const value = parseInt((valueRaw || "").replace(/\D/g, "")) || 0;

      if (code === "157") {
        record.opening_quantity += value;
      } else if (code === "158") {
        record.closing_quantity += value;
      } else if (code === "156") {
        if (currentMovement === "TRANSFER") {
          record.total_transfer_quantity += value;
        } else if (currentMovement === "ENTREGA") {
          record.total_delivered_quantity += value;
        } else {
          record.total_other_quantity += value;
        }
      }
    }
  }

  return Array.from(productMap.values());
}