import { createOrUpdateCategoryService, deleteCategoryService, getAllCategorieService } from "../service/patCategory.service.js";
import { errorResponse, successResponse } from "../util/responseHandler.js";

export const getCategoriesController = async (req, res) => {
    try {
        const result = await getAllCategorieService(req.query);
        return successResponse(res, result, "patCategory fetched");
    } catch (error) {
        return errorResponse(res, error.message, 500);
    }
};

export const createUpdatePetCategory = async (req, res) => {
    try {
        const category = await createOrUpdateCategoryService(req.body);
        return successResponse(
            res,
            { data: category },
            req.body.id ? "Category updated" : "Category created"
        );
    } catch (error) {
        return errorResponse(res, error.message, 500);
    }
};

export const removePetCategory = async (req, res) => {
    try {
        await deleteCategoryService(req.body._id);
        return successResponse(res, null, "Category deleted");
    } catch (error) {
        return errorResponse(res, error.message, 500);
    }
};