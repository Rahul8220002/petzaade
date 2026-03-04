import express from "express"

import { authMiddleware } from "../middleware/auth.middleware.js";
import { createBlog, deleteBlog, getAllBlogs, getBlogById, removeBlogcontent, removeBlogImage, updateBlog } from "../controllers/blog.controller.js";

const blogRouter = express.Router();

blogRouter.post("/blog/add", authMiddleware({ requireAdmin: true }), createBlog);
blogRouter.post("/blog/update", authMiddleware({ requireAdmin: true }), updateBlog);
blogRouter.post("/blog/get", getAllBlogs);
blogRouter.post("/blog/remove", authMiddleware({ requireAdmin: true }), deleteBlog);
blogRouter.post("/blog/getone", authMiddleware({ requireAdmin: true }), getBlogById);
blogRouter.post("/blog/remove-image", authMiddleware({ requireAdmin: true }), removeBlogImage);
blogRouter.post("/blog/remove-content", authMiddleware({ requireAdmin: true }), removeBlogcontent);

export default blogRouter;