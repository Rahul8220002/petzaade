import { createUpdatePrivacyPolicyService, deletePrivacyPolicyService, getAllPrivacyPolicyService } from "../service/privacyPolicy.service.js";
import { errorResponse, successResponse } from "../util/responseHandler.js";

export const createUpdatePrivacyPolicyController = async (req, res) => {
    try {
        const result = await createUpdatePrivacyPolicyService(req.body);

        return successResponse(
            res,
            { data: result },
            req.body.id ? "Privacy Policy updated" : "Privacy Policy created"
        );
    } catch (err) {
        return errorResponse(res, err.message, 500);
    }
};

export const getAllPrivacyPolicyController = async (req, res) => {
    try {
        const result = await getAllPrivacyPolicyService({
            ...req.body,
            id: req.body?.id,
        });
        return successResponse(res, result, "Privacy Policy fetched");
    } catch (err) {
        return errorResponse(res, err.message, 500);
    }
};

export const removePrivacyPolicyController = async (req, res) => {
    try {
        await deletePrivacyPolicyService(req.body.id);
        return successResponse(res, null, "Privacy Policy deleted");
    } catch (error) {
        return errorResponse(res, error.message, 500);
    }
};