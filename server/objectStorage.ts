import { Storage, File } from "@google-cloud/storage";
import { Response } from "express";
import { randomUUID } from "crypto";

const REPLIT_SIDECAR_ENDPOINT = "http://127.0.0.1:1106";

export const objectStorageClient = new Storage({
  credentials: {
    audience: "replit",
    subject_token_type: "access_token",
    token_url: `${REPLIT_SIDECAR_ENDPOINT}/token`,
    type: "external_account",
    credential_source: {
      url: `${REPLIT_SIDECAR_ENDPOINT}/credential`,
      format: {
        type: "json",
        subject_token_field_name: "access_token",
      },
    },
    universe_domain: "googleapis.com",
  },
  projectId: "",
});

export class ObjectNotFoundError extends Error {
  constructor() {
    super("Object not found");
    this.name = "ObjectNotFoundError";
    Object.setPrototypeOf(this, ObjectNotFoundError.prototype);
  }
}

export class ObjectStorageNotConfiguredError extends Error {
  constructor() {
    super("Object storage is not configured");
    this.name = "ObjectStorageNotConfiguredError";
    Object.setPrototypeOf(this, ObjectStorageNotConfiguredError.prototype);
  }
}

export class ObjectStorageService {
  constructor() {}

  /**
   * Check if object storage is configured and available
   */
  isConfigured(): boolean {
    return !!process.env.PRIVATE_OBJECT_DIR;
  }

  getPrivateObjectDir(): string {
    const rawDir = process.env.PRIVATE_OBJECT_DIR || "";
    if (!rawDir) {
      throw new ObjectStorageNotConfiguredError();
    }
    
    let dir = rawDir;
    
    // Ensure it starts with /
    if (!dir.startsWith("/")) {
      dir = "/" + dir;
    }
    // Remove trailing slashes
    dir = dir.replace(/\/+$/, "");
    
    return dir;
  }

  async downloadObject(file: File, res: Response, cacheTtlSec: number = 3600) {
    try {
      const [metadata] = await file.getMetadata();
      res.set({
        "Content-Type": metadata.contentType || "application/octet-stream",
        "Content-Length": metadata.size,
        "Cache-Control": `private, max-age=${cacheTtlSec}`,
      });

      const stream = file.createReadStream();

      stream.on("error", (err) => {
        console.error("Stream error:", err);
        if (!res.headersSent) {
          res.status(500).json({ error: "Error streaming file" });
        }
      });

      stream.pipe(res);
    } catch (error) {
      console.error("Error downloading file:", error);
      if (!res.headersSent) {
        res.status(500).json({ error: "Error downloading file" });
      }
    }
  }

  async getUploadURL(folder: string = "uploads"): Promise<{ url: string; objectPath: string }> {
    const privateObjectDir = this.getPrivateObjectDir();
    const objectId = randomUUID();
    const fullPath = `${privateObjectDir}/${folder}/${objectId}`;
    const { bucketName, objectName } = this.parseObjectPath(fullPath);

    const url = await this.signObjectURL({
      bucketName,
      objectName,
      method: "PUT",
      ttlSec: 900,
    });

    return { url, objectPath: `/objects/${folder}/${objectId}` };
  }

  async getFile(objectPath: string): Promise<File> {
    let entityDir = this.getPrivateObjectDir();
    if (!entityDir.endsWith("/")) {
      entityDir = `${entityDir}/`;
    }
    
    const normalizedPath = objectPath.startsWith("/objects/") 
      ? objectPath.slice("/objects/".length) 
      : objectPath;
    
    const objectEntityPath = `${entityDir}${normalizedPath}`;
    const { bucketName, objectName } = this.parseObjectPath(objectEntityPath);
    const bucket = objectStorageClient.bucket(bucketName);
    const objectFile = bucket.file(objectName);
    const [exists] = await objectFile.exists();
    if (!exists) {
      throw new ObjectNotFoundError();
    }
    return objectFile;
  }

  async uploadBuffer(buffer: Buffer, folder: string, originalName: string): Promise<string> {
    const privateObjectDir = this.getPrivateObjectDir();
    const objectId = `${Date.now()}-${randomUUID()}`;
    const extension = originalName.includes('.') ? originalName.split('.').pop() : 'bin';
    const fullPath = `${privateObjectDir}/${folder}/${objectId}.${extension}`;
    const { bucketName, objectName } = this.parseObjectPath(fullPath);
    
    console.log(`[ObjectStorage] uploadBuffer - privateObjectDir: ${privateObjectDir}`);
    console.log(`[ObjectStorage] uploadBuffer - fullPath: ${fullPath}`);
    console.log(`[ObjectStorage] uploadBuffer - bucketName: "${bucketName}", objectName: "${objectName}"`);
    
    const bucket = objectStorageClient.bucket(bucketName);
    const file = bucket.file(objectName);
    
    try {
      await file.save(buffer, {
        resumable: false,
        metadata: {
          contentType: this.getMimeType(originalName),
          metadata: {
            originalName: originalName,
          },
        },
      });
    } catch (error: any) {
      console.error(`[ObjectStorage] Upload failed:`, error?.message || error);
      throw error;
    }
    
    return `/objects/${folder}/${objectId}.${extension}`;
  }

  async deleteFile(objectPath: string): Promise<void> {
    try {
      const file = await this.getFile(objectPath);
      await file.delete();
    } catch (error) {
      if (error instanceof ObjectNotFoundError) {
        return;
      }
      throw error;
    }
  }

  private getMimeType(filename: string): string {
    const ext = filename.toLowerCase().split('.').pop() || '';
    const mimeTypes: Record<string, string> = {
      'bin': 'application/octet-stream',
      'ori': 'application/octet-stream',
      'mod': 'application/octet-stream',
      'zip': 'application/zip',
      'pdf': 'application/pdf',
      'png': 'image/png',
      'jpg': 'image/jpeg',
      'jpeg': 'image/jpeg',
      'gif': 'image/gif',
    };
    return mimeTypes[ext] || 'application/octet-stream';
  }

  private parseObjectPath(path: string): { bucketName: string; objectName: string } {
    if (!path.startsWith("/")) {
      path = `/${path}`;
    }
    const pathParts = path.split("/");
    if (pathParts.length < 3) {
      throw new Error("Invalid path: must contain at least a bucket name");
    }

    const bucketName = pathParts[1];
    const objectName = pathParts.slice(2).join("/");

    return { bucketName, objectName };
  }

  private async signObjectURL({
    bucketName,
    objectName,
    method,
    ttlSec,
  }: {
    bucketName: string;
    objectName: string;
    method: "GET" | "PUT" | "DELETE" | "HEAD";
    ttlSec: number;
  }): Promise<string> {
    const request = {
      bucket_name: bucketName,
      object_name: objectName,
      method,
      expires_at: new Date(Date.now() + ttlSec * 1000).toISOString(),
    };
    const response = await fetch(
      `${REPLIT_SIDECAR_ENDPOINT}/object-storage/signed-object-url`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(request),
      }
    );
    if (!response.ok) {
      throw new Error(
        `Failed to sign object URL, errorcode: ${response.status}, ` +
          `make sure you're running on Replit`
      );
    }

    const { signed_url: signedURL } = await response.json();
    return signedURL;
  }
}

export const objectStorageService = new ObjectStorageService();
