import { createBlogService, deleteBlogService, getAllBlogsService, getBlogByIdService, removeContentService, removeImageService, updateBlogService } from "../service/blog.service.js";
import { errorResponse, successResponse } from "../util/responseHandler.js";

const createBlog = async (req, res) => {
    try {
        const blog = await createBlogService(req.body);
        if (blog.succes) {
            return successResponse(res, null, "Blog created successfully", 201)
        }
        return errorResponse(res, "failed to create", 400)
    } catch (error) {
        return errorResponse(res, "Something went wrong", 500, error?.message)
    }
};

const getAllBlogs = async (req, res) => {
    try {
        const { status } = req.body;
        const blogs = await getAllBlogsService(status);
        return successResponse(res, blogs.blogs, "Blog fetch successfully", 201)
    } catch (error) {
        return errorResponse(res, error?.message || "Something went wrong", 500, error?.message)
    }
};

const getBlogById = async (req, res) => {
    try {
        const { _id } = req.body;
        if (_id === undefined) {
            return errorResponse(res, "_id is required", 400)
        }
        const blog = await getBlogByIdService(_id);

        return successResponse(res, blog.blog, "Blog fetch successfully", 201)

    } catch (error) {
        return errorResponse(res, error.message || "Something went wrong", 500)
    }
};

const updateBlog = async (req, res) => {
    try {
        const blog = await updateBlogService(req.body);
        if (blog.succes) {
            return successResponse(res, blog.blog, "Blog update successfully", 201)
        }
    } catch (error) {
        return errorResponse(res, "Something went wrong", 500, error?.message)
    }
};

const deleteBlog = async (req, res) => {
    try {
        const { _id } = req.body;
        const result = await deleteBlogService(_id);
        return successResponse(res, null, result.message, 201)
    } catch (error) {
        return errorResponse(res, error?.message || "Something went wrong", 500, error?.message)
    }
};

const removeBlogImage = async (req, res) => {
    try {
        const { blogId, imageId } = req.body;

        const blog = await removeImageService(blogId, imageId);
        return successResponse(res, null, "Image removed successfully", 201)
    } catch (error) {
        return errorResponse(res, error?.message || "Something went wrong", 500, error?.message)
    }
};

const removeBlogcontent = async (req, res) => {
    try {
        const { blogId, contentId } = req.body;

        const blog = await removeContentService(blogId, contentId);
        return successResponse(res, null, "removed successfully", 201)
    } catch (error) {
        return errorResponse(res, error?.message || "Something went wrong", 500, error?.message)
    }
};

export { createBlog, deleteBlog, updateBlog, getBlogById, getAllBlogs, removeBlogImage, removeBlogcontent }