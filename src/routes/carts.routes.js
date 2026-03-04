import express from "express"
import { clearCartController, createCartsController, getCartController, removeCartItemController } from "../controllers/carts.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";

const cartsRouter = express.Router();

cartsRouter.post("/cart/add", authMiddleware({ requireUser: true }), createCartsController);
cartsRouter.post("/cart/get", authMiddleware({ requireUser: true }), getCartController);
cartsRouter.post("/cart/remove/:itemId", authMiddleware({ requireUser: true }), removeCartItemController);
cartsRouter.post("/cart/clear", authMiddleware({ requireUser: true }), clearCartController);

export default cartsRouter;