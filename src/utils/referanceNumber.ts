export const generateShipmentReferenceNumber = (
  organizationId: string,
  invoiceNo: string
): string => {
  const orgPart = organizationId
    .replace(/[^a-zA-Z0-9]/g, '')
    .toUpperCase()
    .slice(0, 4);

  const invoicePart = invoiceNo
    .replace(/\D/g, '')
    .slice(0, 4);

  return `${orgPart}${invoicePart}`;
};
export default generateShipmentReferenceNumber;