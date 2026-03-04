export const generateTransactionId = () => {
    const randomNumber = Math.floor(1000000000 + Math.random() * 9000000000);
    return `TNS${randomNumber}`;
};

export const formatText = (text = "", maxSpaces = 2) => {
    if (!text || typeof text !== "string") return "";

    const trimmed = text.trim();
    let spaceCount = 0;
    let cleaned = "";

    for (const char of trimmed) {
        if (char === " ") {
            spaceCount++;
            if (spaceCount > maxSpaces) continue;
        }
        cleaned += char;
    }

    return cleaned.charAt(0).toUpperCase() + cleaned.slice(1).toLowerCase();
};


export const generateReferralCode = (name = "") => {
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    const prefix = name ? name.substring(0, 3).toUpperCase() : "USR";
    return `${prefix}${random}`;
};


export function getOtpSendTime(date, startTime) {
    const bookingDate = new Date(date);

    const [time, modifier] = startTime.split(" ");
    let [hours, minutes] = time.split(":");

    hours = parseInt(hours);
    minutes = parseInt(minutes);

    if (modifier === "PM" && hours !== 12) {
        hours += 12;
    }
    if (modifier === "AM" && hours === 12) {
        hours = 0;
    }

    bookingDate.setHours(hours);
    bookingDate.setMinutes(minutes);
    bookingDate.setSeconds(0);

    // Subtract 10 minutes
    bookingDate.setMinutes(bookingDate.getMinutes() - 10);

    return bookingDate;
}

export const shouldSendPendingReminder = (kyc) => {
  if (!kyc) return true;

  if (kyc.kycReminderCount >= 4) return false;

  if (!kyc.kycLastReminderAt) return true;

  const days5 = 5 * 24 * 60 * 60 * 1000;
  return Date.now() - new Date(kyc.kycLastReminderAt).getTime() >= days5;
};