// petCategory.routes.js
import express from "express";
import { createUpdatePetCategory, getCategoriesController, removePetCategory } from "../controllers/patCategory.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";

const patCategoryRouter = express.Router();

patCategoryRouter.post("/category/create_update", authMiddleware({ requireAdmin: true }), createUpdatePetCategory);
patCategoryRouter.post("/category/get", getCategoriesController);
patCategoryRouter.post("/category/remove", authMiddleware({ requireAdmin: true }), removePetCategory);

export default patCategoryRouter;
