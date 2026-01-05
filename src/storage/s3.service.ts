import { Injectable, InternalServerErrorException } from '@nestjs/common';
import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

@Injectable()
export class S3Service {
  private client: S3Client;
  private bucket: string;

  constructor() {
    const region = process.env.S3_REGION || 'us-east-1';
    this.bucket = process.env.S3_BUCKET || '';
    const endpoint = process.env.S3_ENDPOINT; // optional for MinIO

    const accessKeyId =
      process.env.S3_ACCESS_KEY_ID || process.env.AWS_ACCESS_KEY_ID;
    const secretAccessKey =
      process.env.S3_SECRET_ACCESS_KEY || process.env.AWS_SECRET_ACCESS_KEY;

    // Only throw error if S3 is actually being used (not during build time)
    if (!accessKeyId || !secretAccessKey) {
      console.warn(
        'S3 credentials not configured. S3 operations will fail at runtime if attempted.',
      );
      // Initialize with dummy credentials to prevent build failures
      this.client = new S3Client({
        region,
        credentials: {
          accessKeyId: 'dummy',
          secretAccessKey: 'dummy',
        },
      });
      return;
    }

    this.client = new S3Client({
      region,
      endpoint: endpoint || undefined,
      forcePathStyle: !!endpoint,
      credentials: {
        accessKeyId: accessKeyId,
        secretAccessKey: secretAccessKey,
      },
    });
  }

  async getPresignedPut(key: string, contentType: string, expiresIn = 60) {
    if (!this.bucket)
      throw new InternalServerErrorException('S3_BUCKET not configured');
    const cmd = new PutObjectCommand({
      Bucket: this.bucket,
      Key: key,
      ContentType: contentType,
    });
    return getSignedUrl(this.client, cmd, { expiresIn });
  }

  async getPresignedGet(key: string, expiresIn = 60) {
    if (!this.bucket)
      throw new InternalServerErrorException('S3_BUCKET not configured');
    const cmd = new GetObjectCommand({ Bucket: this.bucket, Key: key });
    return getSignedUrl(this.client, cmd, { expiresIn });
  }

  async deleteObject(key: string) {
    if (!this.bucket)
      throw new InternalServerErrorException('S3_BUCKET not configured');
    const cmd = new DeleteObjectCommand({ Bucket: this.bucket, Key: key });
    return this.client.send(cmd);
  }

  // used by migration script to upload buffer
  async uploadBuffer(key: string, buffer: Buffer, contentType: string) {
    if (!this.bucket)
      throw new InternalServerErrorException('S3_BUCKET not configured');
    const cmd = new PutObjectCommand({
      Bucket: this.bucket,
      Key: key,
      Body: buffer,
      ContentType: contentType,
    });
    return this.client.send(cmd);
  }
}
