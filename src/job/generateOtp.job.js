import crypto from "crypto";
export function generateOtp(length = 6) {
  const digits = "0123456789";
  let otp = ""
  for (let i = 0; i < length; i++) {
    const randomIndex = crypto.randomInt(0, digits.length);
    otp += digits[randomIndex];
  }
  return otp;
}