import { client } from "../config/db.js";
import { sendUserOTP } from "../util/otpHandler.util.js";
import { smsTemplates } from "../util/smsTemplates.util.js";
import { generateOtp } from "./generateOtp.job.js";

export const scheduleOtp = (bookingId, userId, otpSendTime, mobile, name, pet_name) => {

    const MAX_DELAY = 2147483647;

    let delay = otpSendTime.getTime() - Date.now();
    if (delay <= 0) return;

    if (delay > MAX_DELAY) {
        // re-schedule later instead of overflow
        setTimeout(() => {
            scheduleOtp(bookingId, userId, otpSendTime, mobile, name, pet_name);
        }, MAX_DELAY);
        return;
    }

    setTimeout(async () => {

        try {
            const otp = generateOtp();

            await client.setEx(
                `booking:otp:${bookingId}`,
                3600, // 1 hour 
                JSON.stringify({
                    otp,
                    userId,
                    bookingId,
                    createdAt: new Date()
                })
            );

            await sendUserOTP({
                templateid: "1007715024142492407",
                mobile,
                template: smsTemplates.service_start_otp,
                data: { name, otp, pet_name, bookingId }
            })

        } catch (error) {
            throw new Error("OTP scheduling error")
        }

    }, delay);
};
