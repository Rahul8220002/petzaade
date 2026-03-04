// petCategory.routes.js
import express from "express";
import { createUpdateTermController, getAllTermController, removeTermController } from "../controllers/tramAndCondition.Controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";


const termAndConditionRouter = express.Router();

termAndConditionRouter.post("/term/create_update", authMiddleware({ requireAdmin: true }), createUpdateTermController);
termAndConditionRouter.post("/term/get", getAllTermController);
termAndConditionRouter.post("/term/remove", authMiddleware({ requireAdmin: true }), removeTermController);

export default termAndConditionRouter;