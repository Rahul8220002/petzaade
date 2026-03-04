import { addCardToSectionService, deleteCmsCardService, deleteCmsPageService, deleteCmsSectionService, getallcmsService, getCmsService, updateCmsCardService, upsertCmsSectionService } from "../service/cms/cms.service.js";
import { sendContactUsEmail } from "../util/mailer.js";
import { errorResponse, successResponse } from "../util/responseHandler.js";

export const saveCmsController = async (req, res) => {
    try {
        const { pageName, type, data } = req.body;
        if (!pageName || !type || !data) {
            return errorResponse(res, "Invalid payload", 400);
        }
        const section = {
            type,
            data,
        };
        const result = await upsertCmsSectionService({
            pageName,
            section,
        });
        return successResponse(
            res,
            result.cms,
            "CMS section saved successfully",
            200
        );
    } catch (error) {
        return errorResponse(res, error.message, 500);
    }
};

export const getCmsController = async (req, res) => {
    try {
        const { pageName } = req.params;
        if (!pageName) {
            errorResponse(res, null, "pageName is required", 400);
            return;
        }
        const result = await getCmsService({ pageName });
        return successResponse(res, result.cms, "CMS page retrieved successfully", 200);
    } catch (error) {
        errorResponse(res, error.message || "Something went wrong", 500);
    }
};

export const getAllCmsController = async (req, res) => {
    try {
        const result = await getallcmsService();
        return successResponse(res, result.cmsPages, "All CMS pages retrieved successfully", 200);
    } catch (error) {
        errorResponse(res, error.message || "Something went wrong", 500);
    }
    ;
};

export const deleteCmsCardController = async (req, res) => {
    try {
        const { pageName, sectionType, cardId } = req.body;
        if (!pageName || !sectionType || !cardId) {
            return errorResponse(res, "pageName, sectionType and cardId are required", 404)
        }
        const cms = await deleteCmsCardService({
            pageName,
            sectionType,
            cardId,
        });
        if (cms.success) {
            return successResponse(res, null, "Card deleted successfully", 201)
        }
        return errorResponse(res, "failed to remove", 500, error.message)
    } catch (error) {
        return errorResponse(res, "something went wrong", 500, error.message)
    }
};

export const addCardController = async (req, res) => {
    try {
        const { pageName, sectionType, cardData } = req.body;
        const card = await addCardToSectionService({ pageName, sectionType, cardData });
        return successResponse(res, null, "Card added successfully", 201)
    } catch (error) {
        return errorResponse(res, "something went wrong", 500, error.message)
    }
};

export const deleteCmsSectionController = async (req, res) => {
    try {
        const { pageName, sectionId } = req.body
        if (!pageName || !sectionId) {
            return errorResponse(res, "pageName and sectionId are required", 404, error.message)
        }
        const cms = await deleteCmsSectionService({ pageName, sectionId });
        return successResponse(res, null, "Section deleted successfully", 201)

    } catch (error) {
        return errorResponse(res, "something went wrong", 500, error.message)
    }
};

export const deleteCmsPageController = async (req, res) => {
    try {
        const { _id } = req.body
        if (!_id) {
            return errorResponse(res, "_id required", 404, error.message)
        }
        const cms = await deleteCmsPageService({ _id });
        if (cms.success) {
            return successResponse(res, null, "deleted successfully", 201)
        }
        return errorResponse(res, "failed to remove", 400)

    } catch (error) {
        return errorResponse(res, "something went wrong", 500, error.message)
    }
};

export const contactUscontroller = async (req, res) => {
    try {
        const { email, message, name, subject } = req.body
        if (!email || !message || !subject) {
            return res.status(400).json({ message: "email,subeject and message required" })
        }
        const send = sendContactUsEmail({




            userEmail: email,
            name,
            userSubject: subject,
            message,
        });

        if (send) {
            return res.status(200).json({
                message: "Thanks for contacting us! Our support team will respond within 24 hours.",
            });
        }

        return res.status(500).json({
            message: "Failed to send message",
        });
    } catch (error) {

    }
}

export const updateCmsCard = async (req, res) => {
    try {
        const { pageName, sectionType, cardId, updateData } = req.body;

        if (!pageName || !sectionType || !cardId) {
            return errorResponse(res, "Missing required parameters", 400);
        }

        const result = await updateCmsCardService({
            pageName,
            sectionType,
            cardId,
            updateData,
        });

        return successResponse(
            res,
            result,
            "Card updated successfully",
            200
        );
    } catch (error) {
        return errorResponse(
            res,
            error.message || "Something went wrong",
            500
        );
    }
};
