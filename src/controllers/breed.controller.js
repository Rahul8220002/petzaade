import { createBreedService, deleteBreedService, getBreedsService, updateBreedService } from "../service/breed.service.js";
import { errorResponse, successResponse } from "../util/responseHandler.js";


export const createBreed = async (req, res) => {
    try {
        const breed = await createBreedService(req.body);
        return successResponse(res, null, "Breed created successfully", 201)

    } catch (error) {
        return errorResponse(res, error.message || "Something went wrong", 500);
    }
};


export const getBreeds = async (req, res) => {
    try {
        const breeds = await getBreedsService(req.query);
        return successResponse(res, breeds, "Breed get successfully", 201)
    } catch (error) {
        return errorResponse(res, error.message || "Something went wrong", 500);
    }
};

export const updateBreed = async (req, res) => {
    try {
        const breed = await updateBreedService(req.body);
        return successResponse(res, breed, "Breed updated successfully", 201)

    } catch (error) {
        return errorResponse(res, error.message || "Something went wrong", 500);
    }
};

export const deleteBreed = async (req, res) => {
    try {
        const breed = await deleteBreedService(req.body._id);
        return successResponse(res, breed, "Breed deleted successfully", 200);
    } catch (error) {
        return errorResponse(res, error.message || "Something went wrong", 500);
    }
};

