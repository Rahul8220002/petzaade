import mongoose, { Schema } from "mongoose";

const TermAndConditionSchema = new mongoose.Schema({
    Title: {
        type: String,
        required: true
    },
    slug: {
        type: String,
    },
    Image: {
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

export const TermAndCondition = mongoose.model("TermAndCondition", TermAndConditionSchema)