import mongoose, { Schema } from "mongoose";


const headerImageSchema = new Schema({
    image: {
        type: String,
        required: true,
    },
});

export const HeaderImage = mongoose.model("HeaderImage", headerImageSchema);