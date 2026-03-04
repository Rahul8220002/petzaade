import { Nifidecrypt, Nifiencrypt } from "../lib/encryptdecrypt.js";

const BASE = process.env.BASE_URL;

export const NIFI_API = {
    AADHAR_VERIFY: `${BASE}/v1/verifyaadhar`,
    PAN_VERIFY: `${BASE}/v1/verifypan`,
    IFSC_VERIFY: `${BASE}/v1/verifyifsc`,
    BANK_VERIFY: `${BASE}/v1/getbanks`,
};

export const callNifiApi = async ({
    url,
    method = "POST",
    payload = {},
}) => {
    const encryptedPayload = payload ? Nifiencrypt(payload) : null;

    const response = await axios({
        method,
        url,
        headers: {
            accept: "application/json",
            "Content-Type": "application/json",
            "x-client-id": process.env.X_CLIENT_ID,
            "x-api-key": process.env.X_API_KEY,
        },
        data: encryptedPayload ? { body: encryptedPayload } : undefined,
        timeout: 60000,
        validateStatus: () => true,
    });

    if (!response?.data?.body) {
        throw new Error("Invalid NIFI response format");
    }

    // 🔥 decrypt ONCE, always
    return Nifidecrypt(response.data.body);
};
