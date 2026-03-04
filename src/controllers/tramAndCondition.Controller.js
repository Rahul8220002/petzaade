import { createUpdateTermService, deleteTermService, getAllTermService } from "../service/termAndCondition.service.js";
import { errorResponse, successResponse } from "../util/responseHandler.js";

export const createUpdateTermController = async (req, res) => {
    try {
        const result = await createUpdateTermService(req.body);

        return successResponse(
            res,
            { data: result },
            req.body.id ? "Term & Condition updated" : "Term & Condition created"
        );
    } catch (err) {
        return errorResponse(res, err.message, 500);
    }
};

export const getAllTermController = async (req, res) => {
    try {
        const result = await getAllTermService({
            ...req.body,
            id: req.body?.id,
        });
        return successResponse(res, result, "Term & Condition fetched");
    } catch (err) {
        return errorResponse(res, err.message, 500);
    }
};

export const removeTermController = async (req, res) => {
    try {
        await deleteTermService(req.body.id);
        return successResponse(res, null, "Category deleted");
    } catch (error) {
        return errorResponse(res, error.message, 500);
    }
};