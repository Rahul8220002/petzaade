import mongoose from "mongoose";

const serviceSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
    },
    status: {
        type: String,
        enum: ["1", "0"],
        default: "1",
    },
}, { timestamps: true });
serviceSchema.index({ name: 1 });

export const Service = mongoose.model("Service", serviceSchema)
