import express from "express";
import { createTshirtController, getAllTshirtController, removeTshirtController, updateTshirtController } from "../controllers/tshirt.controller.js";
import { tShirtUpdateValidator, tShirtValidator } from "../validator/joi.Validator.js";
import { validateMiddleware } from "../middleware/validator.middleware.js";
import { authMiddleware } from "../middleware/auth.middleware.js";

const tshirtRouter = express.Router();

tshirtRouter.post("/tshirt/create", authMiddleware({ requireAdmin: true }), validateMiddleware(tShirtValidator), createTshirtController);
tshirtRouter.post("/tshirt/update", authMiddleware({ requireAdmin: true }), validateMiddleware(tShirtUpdateValidator), updateTshirtController);
tshirtRouter.post("/tshirt/get", getAllTshirtController);
tshirtRouter.post("/tshirt/remove", authMiddleware({ requireAdmin: true }), removeTshirtController);

export default tshirtRouter;