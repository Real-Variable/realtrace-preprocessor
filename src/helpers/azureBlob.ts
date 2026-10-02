import { BlockBlobClient } from '@azure/storage-blob';
// import { DefaultAzureCredential } from '@azure/identity';
import { v1 as uuidv1 } from 'uuid';
require('dotenv').config();
import azureStorage from 'azure-storage';
import fs from 'fs';
import path from 'path';
import { BlobServiceClient, StorageSharedKeyCredential, newPipeline } from '@azure/storage-blob';
import intoStream from 'into-stream';
const { Readable } = require('stream').Readable;
import streamifier from 'streamifier';

class AzureBlob {
  public uploadBlobsToContainer = async (params: any) => {
    return new Promise(async (resolve, reject) => {
      const sharedKeyCredential = new StorageSharedKeyCredential(
        process.env.AZURE_STORAGE_ACCOUNT_NAME,
        process.env.AZURE_STORAGE_ACCOUNT_ACCESS_KEY,
      );
      const pipeline = newPipeline(sharedKeyCredential);
      const blobServiceClient = new BlobServiceClient(`https://${process.env.AZURE_STORAGE_ACCOUNT_NAME}.blob.core.windows.net`, pipeline);

      const getBlobName = originalName => {
        const identifier = Math.random().toString().replace(/0\./, '');
        return `${identifier}-${originalName}`;
      };
      const blobName = getBlobName(params.file_name);
      const containerClient = blobServiceClient.getContainerClient(process.env.AZURE_STORAGE_CONTAINER_NAME);
      const blockBlobClient = containerClient.getBlockBlobClient(blobName);
      const ONE_MEGABYTE = 1024 * 1024;
      const uploadOptions = { bufferSize: 4 * ONE_MEGABYTE, maxBuffers: 20 };
      const buffer = params.data;
      const stream = streamifier.createReadStream(buffer);
      try {
        const uploadBlobResponse = await blockBlobClient.uploadStream(stream, uploadOptions.bufferSize, uploadOptions.maxBuffers, {
          blobHTTPHeaders: { blobContentType: params.mimetype },
        });
        console.log('blockBlobClient.url', blockBlobClient.url);
        return resolve({ status: true, docPath: blockBlobClient.url });
      } catch (err) {
        console.log(err);
        return resolve({ status: false });
      }
    });
  };
}

export default AzureBlob;
