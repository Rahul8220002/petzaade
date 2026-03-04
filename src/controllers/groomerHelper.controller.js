import { createGroomerHelperService, deleteGroomerHelperService, getGroomerHelpersService, updateGroomerHelperService } from "../service/groomerHelper.service.js";
import { errorResponse, successResponse } from "../util/responseHandler.js";

const createGroomerHelper = async (req, res) => {
    try {
        const { name, email, mobile, status } = req.body
        const user = req.user
        if (user?.role !== "goomer") {
            return errorResponse(res, "invalid role", 400);
        }

        const payload = {
            groomerId: user?.id, name, email, mobile, status,
        }
        const helper = await createGroomerHelperService(payload);
        return successResponse(res, null, "Groomer helper created successfully", 201)
    } catch (error) {
        return errorResponse(res, error.message || "Something went wrong", 500);
    }
};

const getGroomerHelpers = async (req, res) => {
    try {
        const user = req.user
        let query = {};
        if (user.role === "goomer") {
            query.groomerId = user.id;
        }
        const helpers = await getGroomerHelpersService(query);
        return successResponse(res, helpers, "Groomer helpers retrieved successfully", 201)
    } catch (error) {
        return errorResponse(res, error.message || "Something went wrong", 500);
    }
};

const updateGroomerHelper = async (req, res) => {
    try {
        const { _id, ...updatedate } = req.body
        const updated = await updateGroomerHelperService(
            _id,
            updatedate
        );
        return successResponse(res, updated, "Groomer helper updated successfully", 201)
    } catch (error) {
        return errorResponse(res, error.message || "Something went wrong", 500);
    }
};

const deleteGroomerHelper = async (req, res) => {
    try {
        await deleteGroomerHelperService(req.body._id);
        return successResponse(res, null, "Groomer helper deleted successfully", 201)

    } catch (error) {
        return errorResponse(res, error.message || "Something went wrong", 500);
    }
};

export { createGroomerHelper, getGroomerHelpers, updateGroomerHelper, deleteGroomerHelper }