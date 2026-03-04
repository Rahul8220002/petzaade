import mongoose from "mongoose";
import { Blog } from "../models/blog.model.js";

export const createBlogService = async (payload) => {
    const {
        title,
        description,
        content,
        images,
        status
    } = payload;

    if (!title) {
        throw Error("Title is required")
    }

    const blog = await Blog.create({
        title,
        description,
        content,
        images,
        status
    });

    return { succes: true, blog };
};

export const updateBlogService = async (payload) => {

    const {
        title,
        description,
        content,
        images,
        status,
        _id
    } = payload;
    const blog = await Blog.findById(_id);
    if (!blog) {
        throw new Error("Blog not found");
    }

    if (title !== undefined) blog.title = title;
    if (description !== undefined) blog.description = description;
    if (content !== undefined) blog.content = content;
    if (images !== undefined) blog.images = images;
    if (status !== undefined) blog.status = status;

    await blog.save();
    return { succes: true, blog };
};

export const getAllBlogsService = async (status) => {
    const filter = {};

    if (status) {
        filter.status = status;
    }

    const blogs = await Blog.find(filter).sort({ createdAt: -1 });
    return { succes: true, blogs };
};

export const getBlogByIdService = async (blogId) => {
    const blog = await Blog.findById(blogId);
    if (!blog) {
        throw new Error("Blog not found");
    }
    return blog;
};

export const deleteBlogService = async (_id) => {
    const blog = await Blog.findByIdAndDelete(_id);
    if (!blog) {
        throw new Error("Blog not found");
    }
    return { message: "Blog deleted successfully" };
};

export const removeImageService = async (blogId, imageId) => {
    const blog = await Blog.findOneAndUpdate(
        {
            _id: blogId,
            "images._id": new mongoose.Types.ObjectId(imageId)
        },
        {
            $pull: {
                images: { _id: new mongoose.Types.ObjectId(imageId) }
            }
        },
        { new: true }
    );

    if (!blog) {
        throw new Error("Blog or image not found");
    }

    return blog;
};

export const removeContentService = async (blogId, contentId,) => {

    const blogcontent = await Blog.findOneAndUpdate(
        {
            _id: blogId,
            "content._id": new mongoose.Types.ObjectId(contentId)
        },
        {
            $pull: {
                content: { _id: new mongoose.Types.ObjectId(contentId) }
            }
        },
        { new: true }
    );
    if (!blogcontent) {
        throw new Error("Blog or contentId not found");
    }



    return blogcontent;
};

