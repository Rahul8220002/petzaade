import mongoose from "mongoose";

const blogSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true
        },

        description: {
            type: String,
        },

        content: [
            {
                contentTitle: {
                    type: String,
                },
                contentData: {
                    type: String,
                }
            }
        ],
        images: [
            {
                url: {
                    type: String,
                    required: true
                }
            }
        ],

        status: {
            type: String,
            enum: ["draft", "published"],
            default: "draft"
        }
    },
    { timestamps: true }
);

export const Blog = mongoose.model("Blog", blogSchema);
