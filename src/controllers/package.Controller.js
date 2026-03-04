import { createPackageService, deletePackageService, getPackageService, removeServiceFromPackageService, UpdatedPackageService } from "../service/package.service.js";
import { errorResponse, successResponse } from "../util/responseHandler.js";

export const createPackageController = async (req, res) => {
    try {
        const userId = req.user?.id;

        const pet = await createPackageService({
            ...req.body,
            userId,
        });

        return successResponse(res, null, "Package created successfully", 201);
    } catch (error) {
        return errorResponse(res, error.message, 500);
    }
};

export const updatePackageController = async (req, res) => {
    try {
        const { _id, ...data } = req.body;
        const updatedPetUser = await UpdatedPackageService(_id, data);
        return successResponse(res, null, "Package updated successfully", 201);

    } catch (error) {
        return errorResponse(res, error.message, 500);
    }
};

export const getPackageController = async (req, res) => {
    try {
        const result = await getPackageService(req.body);
        return successResponse(res, result, "Package  fetched successfully");
    } catch (error) {
        return errorResponse(res, error.message, 500);
    }
};

export const removePackage = async (req, res) => {
    try {
        await deletePackageService(req.body._id);
        return successResponse(res, null, "Package deleted successfully");
    } catch (error) {
        return errorResponse(res, error.message, 500);
    }
};

export const removeServiceFromPackageController = async (req, res) => {
    try {
        const { packageId, serviceId } = req.body;

        const data = await removeServiceFromPackageService({
            packageId,
            serviceId,
        });

        return successResponse(
            res,
            data,
            "Service removed from package successfully",
            200
        );
    } catch (error) {
        return errorResponse(res, error.message, 500);
    }
};
