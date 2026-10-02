import { Expose, Transform, Type } from 'class-transformer';

export class ShipmentRegistrationClassModel {
    // @Expose({ name: 'shipmentRegistrationType' })
    shipmentRegistrationType: string;

    // @Expose({ name: 'carrierName' })
    carrierName: string;

    // @Expose({ name: 'containerNumber' })
    containerNumber: string;

    // @Expose({ name: 'shipmentReferenceNo' })
    shipmentReferenceNo: string;

    // @Expose({ name: 'invoiceNumber' })
    invoiceNumber: string;

    // @Expose({ name: 'mode' })
    mode: string;

    // @Expose({ name: 'awbNumber' })
    awbNumber: string;

    // @Expose({ name: 'flightNumber' })
    flightNumber: string;

    // @Expose({ name: 'hawbNumber' })
    hawbNumber: string;

    // @Expose({ name: 'mblNumber' })
    mblNumber: string;

    // @Expose({ name: 'bookingNumber' })
    bookingNumber: string;

    // @Expose({ name: 'shipmentMode' })
    shipmentMode: string;

    // @Expose({ name: 'hblNumber' })
    hblNumber: string;

    // @Expose({ name: 'incoTerms' })
    incoTerms: string;

    // @Expose({ name: 'shipperName' })
    shipperName: string;

    // @Expose({ name: 'consigneeName' })
    consigneeName: string;

    // @Expose({ name: 'actualETA' })
    actualETA: string;

    // @Expose({ name: 'totalPack' })
    totalPack: string;

    // @Expose({ name: 'packUOM' })
    packUOM: string;

    // @Expose({ name: 'totalWeight' })
    totalWeight: string;

    // @Expose({ name: 'weightUOM' })
    weightUOM: string;

    // @Expose({ name: 'totalVolume' })
    totalVolume: string;

    // @Expose({ name: 'volumeUOM' })
    volumeUOM: string;

    // @Expose({ name: 'vesselImo' })
    vesselImo: string;

    // @Expose({ name: 'vesselMmsi' })
    vesselMmsi: string;

    // @Expose({ name: 'portOfOrigin' })
    portOfOrigin: string;

    // @Expose({ name: 'portOfDestination' })
    portOfDestination: string;

    // @Expose({ name: 'identifier' })
    identifier: string;

    // @Expose({ name: 'email' })
    email: string;

    // @Expose({ name: 'notify' })
    // @Type(() => NotifyClassModel)
    notify: NotifyClassModel[]

    errorStatus: boolean;
    
    errorFieldName: string | null;
    
    error: string | null;
}

export class NotifyClassModel {
    // @Expose({ name: 'identifier' })
    identifier: string;

    // @Expose({ name: 'email' })
    email: string;
}


