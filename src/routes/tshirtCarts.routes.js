import express from "express"
import { authMiddleware } from "../middleware/auth.middleware.js";
import { addTShirtToCartController, getTShirtCartController, removeTShirtFromCartController } from "../controllers/t-shirtCarts.Controller.js";

const tshirtCartsRouter = express.Router();

tshirtCartsRouter.post("/tshirt/cart/add", authMiddleware({ requireUser: true }), addTShirtToCartController);
tshirtCartsRouter.post("/tshirt/cart/get", authMiddleware({ requireUser: true }), getTShirtCartController);
tshirtCartsRouter.post("/tshirt/cart/remove", authMiddleware({ requireUser: true }), removeTShirtFromCartController);

export default tshirtCartsRouter;