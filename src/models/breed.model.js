import mongoose, { Schema } from "mongoose";


const breedSchema = new Schema(
    {
        type: {
            type: String,
            enum: ["SMALL", "LARGE", "GIANT"],
            required: true
        },

        name: [{
            value: {
                type: String,
                default: null
            }
        }],

        status: {
            type: String,
            enum: ["0", "1"],
            default: "1"
        }
    },
    { timestamps: true }
);

export const Breed = mongoose.model("Breed", breedSchema);
