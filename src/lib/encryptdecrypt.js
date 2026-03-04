import crypto from "crypto";

const algorithm = "aes-256-cbc";

const NifisecretKeyHex = process.env.NIFI_ENCRYPTION_KEY;
const nifiivHex = process.env.NIFI_ENCRYPTION_IV;

const nifi_key = Buffer.from(NifisecretKeyHex, "hex");
const nifi_iv = Buffer.from(nifiivHex, "hex");

export const Nifiencrypt = (data) => {
    try {
        const text = typeof data === "string" ? data : JSON.stringify(data);
        const cipher = crypto.createCipheriv(algorithm, nifi_key, nifi_iv);
        let encrypted = cipher.update(text, "utf8", "hex");
        encrypted += cipher.final("hex");
        return encrypted;
    } catch (error) {
        return null;
    }
};

const isValidHex = (str) => /^[0-9a-fA-F]+$/.test(str);

export const Nifidecrypt = (encryptedText) => {
    try {
        if (!isValidHex(encryptedText)) {
            throw new Error("Invalid hex string");
        }

        const decipher = crypto.createDecipheriv(algorithm, nifi_key, nifi_iv);
        let decrypted = decipher.update(encryptedText, "hex", "utf8");
        decrypted += decipher.final("utf8");

        try {
            return JSON.parse(decrypted);
        } catch {
            return decrypted;
        }
    } catch (error) {
        return null;
    }
};