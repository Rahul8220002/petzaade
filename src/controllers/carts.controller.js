import { cartsCreateService, clearCartService, getCartService, removeCartItemService } from "../service/carts.service.js";
import { errorResponse, successResponse } from "../util/responseHandler.js";

export const createCartsController = async (req, res) => {
    try {

        const payload = {
            userId: req.user.id,
            packageId: req.body.packageId,
            type: req.body.type,
            breedName: req.body.breedName
        };
        const result = await cartsCreateService(payload);

        return successResponse(res, { data: result }, "Added successfully");
    } catch (err) {
        return errorResponse(res, err.message, 500);
    }
};

export const getCartController = async (req, res) => {
    try {
        const userId = req.user.id;

        const cart = await getCartService(userId);
        return successResponse(
            res,
            cart,
            "fetch successfully",
        );

    } catch (error) {
        return errorResponse(error, error.message, 500);
    }
};

export const removeCartItemController = async (req, res) => {
    try {
        const userId = req.user.id;
        const { itemId } = req.params;

        const cart = await removeCartItemService(userId, itemId);

        return successResponse(
            res,
            null,
            "remove successfully",
        );
    } catch (error) {
        return errorResponse(res, error, error.message, 500);
    }
};

export const clearCartController = async (req, res) => {
    try {
        const userId = req.user.id;

        const cart = await clearCartService(userId);
        return successResponse(
            res,
            { data: cart },
            "Cart cleared",
        );

    } catch (error) {
        return errorResponse(res, err.message, 500);
    }
};
