import fs from "fs";
import formidable from "formidable";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import s3Client from "../util/s3.Bucket.util.js";

export const parseForm = (req) => {
  return new Promise((resolve, reject) => {
    const form = formidable({
      multiples: true,
      maxFileSize: 200 * 1024 * 1024,
    });

    form.parse(req, (err, fields, files) => {
      if (err) return reject(err);
      resolve({ fields, files });
    });
  });
};

export const uploadFilesToS3 = async (fileArray = []) => {
  if (
    !process.env.AWS_S3_BUCKET_NAME ||
    !process.env.S3_ENDPOINT
  ) {
    throw new Error("S3 configuration missing");
  }

  return Promise.all(
    fileArray.map(async (file) => {
      try {
        if (!file?.filepath || !file?.originalFilename) {
          throw new Error("Invalid file object");
        }

        const fileKey = `uploads/${Date.now()}-${file.originalFilename}`;
        const stream = fs.createReadStream(file.filepath);

        await s3Client.send(
          new PutObjectCommand({
            Bucket: process.env.AWS_S3_BUCKET_NAME,
            Key: fileKey,
            Body: stream,
            ContentType: file.mimetype,
            ACL: "public-read", // remove if provider blocks ACLs
          })
        );

        // remove temp file
        fs.unlink(file.filepath, () => { });

        // Permanent public URL
        const baseUrl = process.env.S3_ENDPOINT.replace(/\/$/, "");
        const publicUrl = `${baseUrl}/${process.env.AWS_S3_BUCKET_NAME}/${fileKey}`;

        return {
          name: file.originalFilename,
          type: file.mimetype?.startsWith("video/") ? "video" : "image",
          url: publicUrl,
          success: true,
        };
      } catch (error) {
        return {
          name: file?.originalFilename || "unknown",
          success: false,
          error: error.message,
        };
      }
    })
  );
};
