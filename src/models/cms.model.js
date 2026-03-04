import mongoose from "mongoose";

const sectionSchema = new mongoose.Schema(
    {
        type: {
            type: String,
            required: true,
            // enum: ["features", "testimonial", "contact", "hero", "faq", "about"],
        },
        data: {
            type: mongoose.Schema.Types.Mixed,
            required: true,
        },
    },

);

const cmsSchema = new mongoose.Schema(
    {
        pageName: {
            type: String,
            required: true,
            trim: true,
        },
        image: {
            type: String,
            default: null,
        },

        content: {
            sections: {
                type: [sectionSchema],
                required: true,
                default: [],
            },
        },
    },
    { timestamps: true }
);

export const CMS = mongoose.model("CMS", cmsSchema);


