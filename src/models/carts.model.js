import mongoose from "mongoose";

const cartSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Auth",
        required: true,
    },

    items: [
        {
            packageId: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Package",
                required: true,
            },

            petId: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Pet",
                required: false,
            },

            // 🔑 selected breed price (ONLY ONE OBJECT)
            breedPrice: {
                breedId: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "Breed",
                    required: false,
                },
                breedType: {
                    type: String,
                    enum: ["SMALL", "MEDIUM", "LARGE", "GIANT"],
                    required: false,
                },
                breedName: {
                    type: String,
                    default: null
                },
                price: {
                    type: Number,
                    required: false,
                }
            },

            quantity: {
                type: Number,
                default: 1
            }
        }
    ],

    status: {
        type: String,
        enum: ["PENDING", "RESOLVED", "FILED", "CANCELLED"],
        default: "PENDING",
    }

}, { timestamps: true });

export const Carts = mongoose.model("Carts", cartSchema)
