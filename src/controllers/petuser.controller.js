import { createPetUserService, deletePetUserService, getPetUserService, UpdatedPetUserService } from "../service/petuser.service.js";
import { errorResponse, successResponse } from "../util/responseHandler.js";

export const createPetUserController = async (req, res) => {
    try {
        const userId = req.user?.id;

        const pet = await createPetUserService({
            ...req.body,
            userId,
        });

        return successResponse(res, null, "Pet created successfully", 201);
    } catch (error) {
        return errorResponse(res, error.message, 500);
    }
};

export const updatePetUserController = async (req, res) => {
    try {
        const { _id, ...data } = req.body;
        const updatedPetUser = await UpdatedPetUserService(_id, data);
        return successResponse(res, null, "Pet updated successfully", 201);

    } catch (error) {
        return errorResponse(res, error.message, 500);
    }
};

export const getPetUserController = async (req, res) => {
    try {
        const userId = req.user?.id;
        const result = await getPetUserService({ ...req.body, userId });
        return successResponse(res, result, "Pet users fetched successfully");
    } catch (error) {
        return errorResponse(res, error.message, 500);
    }
};

export const removePetUser = async (req, res) => {
    try {
        await deletePetUserService(req.body._id);
        return successResponse(res, null, " User Pet deleted successfully");
    } catch (error) {
        return errorResponse(res, error.message, 500);
    }
};
