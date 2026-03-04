import fs from "fs";
import dotenv from "dotenv"
dotenv.config({
  path: ".env"
});
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
 
const s3Client = new S3Client({
  endpoint: process.env.S3_ENDPOINT,
  region: "us-east-1",
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY,
    secretAccessKey: process.env.S3_SECRET_KEY,
  },
  forcePathStyle: true,
});
 
export default s3Client;
 
const uploadToS3 = async (filepath, originalFilename, mimetype) => {
  try {
    const stream = fs.createReadStream(filepath);
    const fileKey = `uploads/${Date.now()}-${originalFilename}`;
    const command = new PutObjectCommand({
      Bucket: process.env.AWS_S3_BUCKET_NAME,
      Key: fileKey,
      Body: stream,
      ContentType: mimetype,
    });
    await s3Client.send(command);
    const url = `https://${process.env.AWS_S3_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${fileKey}`;
    return { success: true, url };
  } catch (err) {
    return { success: false, error: "Upload failed" };
  }
};
 
 
 
export { uploadToS3 };