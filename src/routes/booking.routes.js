import express from "express";
import { acceptBookingController, createBookingController, getBookingHistoryController, updateBookingController, verifyBookingOtpController } from "../controllers/booking.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";
import { sendMulticastNotification } from "../service/firebase.service.js";

const bookingRouter = express.Router();

bookingRouter.post("/booking/create", authMiddleware({ requireUser: true }), createBookingController);
bookingRouter.post("/booking/update", authMiddleware({ requireUser: true }), updateBookingController);
bookingRouter.post("/booking/history", authMiddleware({ requireUser: true }), getBookingHistoryController);
bookingRouter.post("/verify-otp", verifyBookingOtpController);
bookingRouter.post(
    "/booking/:bookingId/accept",
    authMiddleware({ requireUser: true }),
    acceptBookingController
);
bookingRouter.post("/send-notification", async (req, res) => {
    try {
        const { token } = req.body;

        const response = await sendMulticastNotification({
            token
        });

        res.json({
            success: true,
            message: "Notification sent",
            response,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message,
        });
    }
});

export default bookingRouter;