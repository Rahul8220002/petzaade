import { createTShirtService, deleteTShirtService, getTShirtService, UpdatedTShirtService } from "../service/tshirt.service.js";
import { errorResponse, successResponse } from "../util/responseHandler.js";

export const createTshirtController = async (req, res) => {
    try {
        const result = await createTShirtService(req.body);

        return successResponse(
            res,
            { data: result },
            "cloth add ",
        );
    } catch (err) {
        return errorResponse(res, err.message, 500);
    }
};

export const updateTshirtController = async (req, res) => {
    try {
        const { _id, ...data } = req.body;
        await UpdatedTShirtService(_id, data);
        return successResponse(res, null, "cloth updated successfully", 201);

    } catch (error) {
        return errorResponse(res, error.message, 500);
    }
};

export const getAllTshirtController = async (req, res) => {
    try {
        const result = await getTShirtService({
            ...req.body,
            id: req.body?.id,
        });
        return successResponse(res, result, "cloth & Condition fetched");
    } catch (err) {
        return errorResponse(res, err.message, 500);
    }
};

export const removeTshirtController = async (req, res) => {
    try {
        await deleteTShirtService(req.body.id);
        return successResponse(res, null, "cloth deleted");
    } catch (error) {
        return errorResponse(res, error.message, 500);
    }
};

export const removeSizeController = async (req, res) => {
    try {
        const { tShirtId, size } = req.body;

        const removeData = await removeTShirtSizeService(tShirtId, size)
        return successResponse(res, null, "Size removed successfully");

    } catch (error) {
        return errorResponse(res, error.message, 500);
    }
};
