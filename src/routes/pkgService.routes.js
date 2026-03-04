import express from "express";
import { createPkgServiceController, getPkgServiceController, removePkgService, updatePkgServiceController } from "../controllers/pkgService.Controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";
import { serviceUpdateValidator, serviceValidator } from "../validator/joi.Validator.js";
import { validateMiddleware } from "../middleware/validator.middleware.js";

const serviceRouter = express.Router();

serviceRouter.post("/service/create", authMiddleware({ requireAdmin: true }), validateMiddleware(serviceValidator), createPkgServiceController);
serviceRouter.post("/service/update", authMiddleware({ requireAdmin: true }), validateMiddleware(serviceUpdateValidator), updatePkgServiceController);
serviceRouter.post("/service/get", getPkgServiceController);
serviceRouter.post("/service/remove", authMiddleware({ requireAdmin: true }), removePkgService);

export default serviceRouter;