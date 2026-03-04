import mongoose from "mongoose";

const paymaentOrderSchema = new mongoose.Schema({
    orderId: {
        type: String,
        required: true,
    },
    data: {
        type: String,
        required: true,
    },
    status: {
        type: String,
        enum: ["pending", "completed", "failed"],
        default: "pending",
    }

}, { timestamps: true });

export const PaymentOrder = mongoose.model("PaymentOrder", paymaentOrderSchema);