import mongoose, { Schema } from "mongoose";

const PrivacyPolicySchema = new mongoose.Schema({
    Title: {
        type: String,
        required: true
    },
    slug: {
        type: String,
    },
    Content: {
        type: String,
    },
    status: {
        type: String,
        enum: ["1", "0"],
        default: "1",
    },
}, { timestamps: true })

export const PrivacyPolicy = mongoose.model("PrivacyPolicy", PrivacyPolicySchema)