import { createOrUpdateKycService, getAllKycService, kycChangeStatusService } from "../service/kyc.service.js";
import { errorResponse, successResponse } from "../util/responseHandler.js";

export const createOrUpdateKycController = async (req, res) => {
    const userId = req.user?.id;
    try {
        const {
            personalDetails,
            idProof,
            bankDetails,
            addresses,
            liveimageProof,
            // livevideoProof,
            equipments
        } = req.body;

        const result = await createOrUpdateKycService({
            goomerId: userId,
            personalDetails,
            idProof,
            bankDetails,
            liveimageProof,
            // livevideoProof,
            addresses,
            equipments
        });
        if (result.success) {
            return successResponse(res, null, "KYC created/updated successfully", 201);
        }
        return errorResponse(res, "KYC creation/update failed", 400);

    } catch (error) {
        return errorResponse(res, error.message || "Something went wrong", 500);
    }
};

export const getAllKycController = async (req, res) => {
    try {
        const userId = req.user?.id;
        const userRole = req.user?.role;

        const {
            page,
            limit,
            status,
            search,
            goomerId
        } = req.body;
        const result = await getAllKycService({
            page,
            limit,
            status,
            search,
            goomerId: userRole === "admin" ? goomerId : userId
        });

        // ADMIN → return array only
        if (userRole === "admin") {
            return successResponse(res, result, "KYC records fetched successfully.", 200);
        }

        // USER → return object with userId
        return successResponse(res, {
            userId,
            ...result?.kycs[0]?._doc
        });

    } catch (error) {
        return errorResponse(res, "Something went wrong", 500);
    }
};

export const kycChangeStatusController = async (req, res) => {
    try {

        const { kycId, action, remark, status } = req.body;


        if (!kycId || !action) {
            return errorResponse(res, "kycId and action are required", 400);
        }
        const result = await kycChangeStatusService({
            kycId,
            action,
            remark,
            status
        });
        return successResponse(res, result.status, result.message, 200);

    } catch (error) {
        return errorResponse(res, error.message || "Something went wrong", 500);
    }
};