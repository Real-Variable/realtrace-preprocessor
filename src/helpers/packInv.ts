import { BlobServiceClient, StorageSharedKeyCredential } from '@azure/storage-blob';
import { v4 as uuidv4 } from 'uuid';
import dotenv from 'dotenv';

dotenv.config();

class AzureBlob {
  private blobServiceClient: BlobServiceClient;

  constructor() {
    const credential = new StorageSharedKeyCredential(
      process.env.AZURE_STORAGE_ACCOUNT_NAME as string,
      process.env.AZURE_STORAGE_ACCOUNT_ACCESS_KEY as string,
    );

    this.blobServiceClient = new BlobServiceClient(
      `https://${process.env.AZURE_STORAGE_ACCOUNT_NAME}.blob.core.windows.net`,
      credential,
    );
  }

  public async uploadFile(params: {
    fileName: string;
    buffer: Buffer;
    mimeType: string;
    organizationId: string;
    shipmentId: string;
  }) {
    const containerClient = this.blobServiceClient.getContainerClient(
      process.env.AZURE_STORAGE_CONTAINER_NAME as string,
    );

    await containerClient.createIfNotExists();

    const uniqueName = `${uuidv4()}-${params.fileName}`;
    const blobPath = `${params.organizationId}/${params.shipmentId}/${uniqueName}`;

    const blockBlobClient = containerClient.getBlockBlobClient(blobPath);

    await blockBlobClient.uploadData(params.buffer, {
      blobHTTPHeaders: { blobContentType: params.mimeType },
    });

    return {
      status: true,
      url: blockBlobClient.url,
      blobName: blobPath,
    };
  }
}

export default AzureBlob;
