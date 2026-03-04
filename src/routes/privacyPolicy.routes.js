// petCategory.routes.js
import express from "express";
import { createUpdatePrivacyPolicyController, getAllPrivacyPolicyController, removePrivacyPolicyController } from "../controllers/privacyPolicy.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";


const privacyPolicyRouter = express.Router();

privacyPolicyRouter.post("/privacy/create_update", authMiddleware({ requireAdmin: true }), createUpdatePrivacyPolicyController);
privacyPolicyRouter.post("/privacy/get", getAllPrivacyPolicyController);
privacyPolicyRouter.post("/privacy/remove", authMiddleware({ requireAdmin: true }), removePrivacyPolicyController);

export default privacyPolicyRouter;