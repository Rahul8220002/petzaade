import mongoose from "mongoose";
const petUserSchema = new mongoose.Schema(
    {
        petCategoryId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "PetCategory",
            required: true
        },
        name: {
            type: String,
        },

        gender: {
            type: String,
            enum: ["male", "female"],
            required: true,
        },
        Breed: {
            type: String,
        },

        age: {
            type: Number,
            min: 0,
            required: true,
        },
        weight: {
            type: Number,
            min: 0,
            required: true,
        },
        aggression: {
            type: String,
            enum: ["low", "medium", "high"],
            required: true,
        },
        isVaccinated: {
            type: Boolean,
            required: true,
        },
        image: {
            type: String,
        },
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Auth",
            required: true,
        },
    },
    { timestamps: true }
);

const PetUser = mongoose.model("PetUser", petUserSchema);

export default PetUser;
