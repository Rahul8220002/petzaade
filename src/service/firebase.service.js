import admin from "firebase-admin";

const serviceAccount = JSON.parse(
    Buffer.from(
        process.env.FIREBASE_SERVICE_ACCOUNT,
        "base64"
    ).toString("utf-8")
);

if (!admin.apps.length) {
    admin.initializeApp({
        credential: admin.credential.cert(serviceAccount)
    });
}

export const sendMulticastNotification = async (message) => {
    if (!message?.tokens?.length) {
        console.log("No tokens found");
        return null;
    }

    try {
        const response = await admin.messaging().sendEachForMulticast({
            tokens: message.tokens,
            notification: message.notification,
            data: message.data,
            android: {
                priority: "high",
                notification: {
                    channelId: "booking_requests",
                    sound: "default",
                },
            },
            apns: {
                payload: {
                    aps: {
                        sound: "default",
                    },
                },
            },
        });

        console.log(response, "res")
        return response;

    } catch (error) {
        console.error("FCM Error:", error);
        throw error;
    }
};
export default admin;