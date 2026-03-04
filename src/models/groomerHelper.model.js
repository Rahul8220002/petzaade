import mongoose from "mongoose";

const groomerHelper = new mongoose.Schema({
    groomerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Auth",
        required: true
    },
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true
    },
    mobile: {
        type: String,
        required: true
    },
    status: {
        type: String
    }
}, { timestamps: true })

export const GroomerHelper = mongoose.model("GroomerHelper", groomerHelper)