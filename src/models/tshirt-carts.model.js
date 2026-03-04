import mongoose from "mongoose";

const t_shirtcartSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Auth",
            required: true,
        },

        items: [
            {
                t_shirtId: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "TShirt",
                    required: true,
                },
                size: {
                    type: String,
                    enum: ["S", "M", "L", "XL", "XXL"],
                    default: null
                }
            }
        ],
    },
    { timestamps: true }
);

export const T_ShirtCarts = mongoose.model(
    "T_ShirtCarts",
    t_shirtcartSchema
);
