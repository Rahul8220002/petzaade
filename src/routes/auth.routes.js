import express from "express";
import { adminLoginController, editProfileController, forgetpassword, getAllUsersController, loginSendOtpController, loginVerifyOtpController, logoutController, registerController, resetPassword, updateUserStatusController, userProfileController, verifyOtpController } from "../controllers/auth.controller.js";
import { enforceStaticRoleGuard } from "../middleware/auth.staticRoll.meddleware.js";
import { authMiddleware } from "../middleware/auth.middleware.js";
import { createAddressController, getAddressesController, removeAddressController, updateAddressController } from "../controllers/address.controller.js";

const authRouter = express.Router();

authRouter.post("/auth/register", registerController);
authRouter.post("/auth/reg/verify-otp", verifyOtpController);
authRouter.post("/auth/login/send-otp", loginSendOtpController);
authRouter.post("/auth/login/verify-otp", loginVerifyOtpController);
authRouter.post("/auth/admin/login", adminLoginController);
authRouter.post("/auth/users/status", authMiddleware({ requireAdmin: true }), updateUserStatusController);
authRouter.post("/auth/users", authMiddleware({ requireAdmin: true }), getAllUsersController);
authRouter.post("/auth/users/profile", authMiddleware({ requireUser: true }), userProfileController);
authRouter.post("/auth/users/address", authMiddleware({ requireUser: true }), createAddressController);
authRouter.post("/auth/users/remove-address", authMiddleware({ requireUser: true }), removeAddressController);
authRouter.post("/auth/users/get-address", authMiddleware({ requireUser: true }), getAddressesController);
authRouter.post("/auth/users/edit-address", authMiddleware({ requireUser: true }), updateAddressController);
authRouter.post("/auth/users/edit", authMiddleware(), editProfileController);
authRouter.post("/auth/forget-pass", forgetpassword);
authRouter.post("/auth/reset-pass/:token", resetPassword);
authRouter.get("/auth/logout", authMiddleware(), logoutController);
export default authRouter;
