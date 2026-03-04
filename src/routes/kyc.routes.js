import express from "express";
import { createOrUpdateKycController, getAllKycController, kycChangeStatusController } from "../controllers/kyc.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";

const kycRouter = express.Router();

kycRouter.post("/kyc/create-or-update", authMiddleware({ requireUser: true }), createOrUpdateKycController);
kycRouter.post("/kyc/change-status", kycChangeStatusController);
kycRouter.post("/kyc/get", authMiddleware({ requireAdmin: true }), getAllKycController);
kycRouter.post("/kyc/get-user", authMiddleware({ requireUser: true }), getAllKycController);

export default kycRouter