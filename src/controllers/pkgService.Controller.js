import { createPkgServiceService, deletePkgServiceService, getPackageService, UpdatedPkgServiceService } from "../service/pkgservice.service.js";
import { errorResponse, successResponse } from "../util/responseHandler.js";

export const createPkgServiceController = async (req, res) => {
    try {
        const userId = req.user?.id;

        const services = await createPkgServiceService({
            ...req.body,
            userId,
        });

        return successResponse(res, null, "Service created successfully", 201);
    } catch (error) {
        return errorResponse(res, error.message, 500);
    }
};

export const updatePkgServiceController = async (req, res) => {
    try {
        const { _id, ...data } = req.body;
        const updatedPetUser = await UpdatedPkgServiceService(_id, data);
        return successResponse(res, null, "Service updated successfully", 201);

    } catch (error) {
        return errorResponse(res, error.message, 500);
    }
};

export const getPkgServiceController = async (req, res) => {
    try {
        const result = await getPackageService(req.body);
        return successResponse(res, result, "Service fetched successfully");
    } catch (error) {
        return errorResponse(res, error.message, 500);
    }
};

export const removePkgService = async (req, res) => {
    try {
        await deletePkgServiceService(req.body._id);
        return successResponse(res, null, " Service deleted successfully");
    } catch (error) {
        return errorResponse(res, error.message, 500);
    }
};
