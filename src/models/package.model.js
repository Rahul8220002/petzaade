import mongoose from "mongoose";

const packageSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
        },
        description: {
            type: String,
            trim: true,
        },
        type: {
            type: String,
            enum: ["cat", "dog", "other"]
        },
        price: {
            type: Number,
        },
        breedPrices: [
            {
                breedSize: {
                    type: String,
                    type: mongoose.Schema.Types.ObjectId,
                    required: true,
                },
                price: {
                    type: Number,
                    required: true,
                },
            }
        ],
        status: {
            type: String,
            enum: ['0', '1'],
            default: '1',
        },
        image: {
            type: String,
        },
        cityId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "City"
        },
        serviceId: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Service",
                required: true,
            }
        ],
        categoryId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "PetCategory",
        },
        colour1: {
            type: String,
            default: "red"
        },
        colour2: {
            type: String,
            default: "blue"
        },

    },
    {
        timestamps: true,
    }
);

export const Package = mongoose.model("Package", packageSchema)