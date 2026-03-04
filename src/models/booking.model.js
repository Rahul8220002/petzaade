import mongoose from "mongoose";
const bookingSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Auth",
        required: true,
    },
    groomerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Auth",
    },

    cartId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Carts",
        required: true,
    },

    addressId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Address",
        required: true,
    },

    petId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "PetUser",
        required: true,
    },

    timeSlot: {
        date: {
            type: Date,
            required: true,
        },
        startTime: {
            type: String,
            required: true,
        },
        endTime: {
            type: String,
            required: true,
        },
    },
    chatId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Chat"
    },
    totalAmount: Number,
    otp: {
        type: String,
    },
    status: {
        type: String,
        enum: ["Pending", "Confirmed", "Cancelled", "Completed", "failed"],
        default: "Pending",
    },
    failedReason: {
        type: String,
        default: null
    }
}, { timestamps: true });

export const Booking = mongoose.model("Booking", bookingSchema);
