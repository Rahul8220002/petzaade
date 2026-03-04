import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Auth",
            required: true
        },

        items: [
            {
                t_shirtId: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "TShirt",
                    required: true
                },
                size: {
                    type: String,
                    enum: ["S", "M", "L", "XL", "XXL"],
                    default: null
                },
                price: {
                    type: Number,
                    required: true
                },
                quantity: {
                    type: Number,
                    required: true
                },
                subtotal: {
                    type: Number,
                    required: true
                }
            }
        ],

        totalAmount: {
            type: Number,
            required: true
        },

        paymentStatus: {
            type: String,
            enum: ["pending", "paid", "failed"],
            default: "pending"
        },

        paymentMethod: {
            type: String,
            enum: ["nifipay", "cod"],
            default: "nifipay"
        },

        paymentId: {
            type: String,
            default: null
        },

        orderStatus: {
            type: String,
            enum: ["created", "confirmed", "shipped", "delivered", "cancelled"],
            default: "created"
        }
    },
    { timestamps: true }
);

export const Order = mongoose.model("Order", orderSchema);
