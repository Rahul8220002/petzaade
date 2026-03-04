import { createAddressService, getAddressesService, removeAddressService, updateAddressService } from "../service/address.service.js";
import { getAddressCoordinates } from "../service/map.service.js";
import { errorResponse, successResponse } from "../util/responseHandler.js";

export const createAddressController = async (req, res) => {
    try {
        const userId = req.user?.id;

        const address = await createAddressService({
            ...req.body,
            userId,
        });

        return successResponse(res, null, "Address created successfully", 201);
    } catch (error) {
        return errorResponse(res, error.message, 500);
    }
};

export const updateAddressController = async (req, res) => {
    try {
        const userId = req.user?.id;
        const { _id, ...data } = req.body;

        if (!_id) {
            return errorResponse(res, "Address id is required", 400);
        }

        await updateAddressService({
            userId,
            addressId: _id,
            data
        });

        return successResponse(res, null, "Address updated successfully", 200);

    } catch (error) {
        return errorResponse(res, error.message, 500);
    }
};

export const getAddressesController = async (req, res) => {
    try {
        const userId = req.user?.id;
        const result = await getAddressesService({ userId });
        return successResponse(res, result, "Addresses fetched successfully");
    } catch (error) {
        return errorResponse(res, error.message, 500);
    }
};

export const removeAddressController = async (req, res) => {
    try {
        const userId = req.user?.id;
        const { addressId } = req.body;

        const data = await removeAddressService({
            userId,
            addressId,
        });

        return successResponse(
            res,
            data,
            "Addresses removed successfully",
            200
        );
    } catch (error) {
        return errorResponse(res, error.message, 500);
    }
};

export const getLocation = async (req, res) => {
    try {
        const { lat, log } = req.body
        const payload = {
            lat, log
        }
        const location = getAddressCoordinates(payload)
        return successResponse(res, location, "location data", 200)
    } catch (error) {
        return errorResponse(res, error.message || "something went wrong", 500);
    }
};