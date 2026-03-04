import { addToTShirtCartService, getTShirtCartService, removeFromTShirtCartService } from "../service/tshirtCarts.service.js";
import { errorResponse, successResponse } from "../util/responseHandler.js";

const addTShirtToCartController = async (req, res) => {
    try {
        const userId = req.user.id;
        const { t_shirtId, size } = req.body;

        if (!t_shirtId) {
            return errorResponse(res, "t_shirtId is required", 400);
        }

        const result = await addToTShirtCartService({ userId, t_shirtId, size });

        return successResponse(res, result.cart, result.message, 200,);

    } catch (error) {
        return errorResponse(res, error.message, 500);
    }
};

const removeTShirtFromCartController = async (req, res) => {
    try {
        const userId = req.user.id;
        const { t_shirtId, size } = req.body;

        if (!t_shirtId) {
            return errorResponse(res, "t_shirtId is required", 400);
        }

        const result = await removeFromTShirtCartService({ userId, t_shirtId, size });

        return successResponse(res, true, result.message, 200, result.cart);

    } catch (error) {
        return errorResponse(res, error.message, 500);
    }
};

const getTShirtCartController = async (req, res) => {
    try {
        const userId = req.user.id;
        const userRoule = req.user.role;
        const role = userRoule ? "admin" : userId;

        const result = await getTShirtCartService(userId);

        return successResponse(res, result.cart, result.message, 200,);

    } catch (error) {
        return errorResponse(res, error.message, 500);
    }
};

export { addTShirtToCartController, removeTShirtFromCartController, getTShirtCartController };