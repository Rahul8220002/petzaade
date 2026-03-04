import { createOrderService, getbookingHistoryService, updateOrderService } from "../service/booking.service.js";
import { errorResponse, successResponse } from "../util/responseHandler.js";

export const createBookingController = async (req, res) => {
    try {
        const userId = req.user.id;

        const order = await createOrderService(userId, req.body);

        return successResponse(res, order, "Order booked successfully", 201);
    } catch (error) {
        return errorResponse(res, error.message, 500);
    }
};

export const updateBookingController = async (req, res) => {
    try {
        const userId = req.user.id;
        const { bookingId, data } = req.body;

        const order = await updateOrderService({
            orderId: bookingId,
            userId,
            updateData: data,
        });

        return successResponse(res, order, "Order updated successfully");
    } catch (error) {
        return errorResponse(res, error.message, 400);
    }
};

export const getBookingHistoryController = async (req, res) => {
    try {
        const userId = req.user.id;
        const { orderId } = req.body;

        const data = await getbookingHistoryService({ userId, orderId });
        return successResponse(
            res,
            { data },
            "booking history fetched successfully"
        );
    } catch (error) {
        return errorResponse(res, error.message, 500);
    }
};

export const verifyBookingOtpController = async (req, res) => {
    try {
        const { bookingId, otp } = req.body;

        if (!bookingId || !otp) {
            return errorResponse(res, "Booking ID and OTP are required", 404)
        }
        const result = await verifyBookingOtp(bookingId, otp);
        return successResponse(res, null, result.message, 200)

    } catch (error) {
        return errorResponse(res, error.message, 500);
    }
};

export const acceptBookingController = async (req, res) => {
    try {
        const groomerId = req.user._id; // from auth middleware
        const { bookingId } = req.params;

        if (!bookingId) {
            return errorResponse(res, "bookingId is required", 400);
        }

        const booking = await acceptBookingService({ bookingId, groomerId });

        return successResponse(
            res,
            {
                bookingId: booking._id,
                status: booking.status,
                groomerId: booking.groomerId,
            },
            "Booking accepted successfully"
        );
    } catch (err) {
        return errorResponse(res, err.message, 400);
    }
};