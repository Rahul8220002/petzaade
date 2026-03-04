import Auth from "../models/auth.model.js";
import { errorResponse } from "../util/responseHandler.js";
import dotenv from "dotenv";

dotenv.config();

export const enforceStaticRoleGuard = async (req, res, next) => {
  try {
    const { email, mobile, role } = req.body || {};
    if (!role) return errorResponse(res, "Role is required", 400);
    const STATIC_ROLES = ["admin", "user", "goomer"];
    if (!STATIC_ROLES.includes(role))
      return errorResponse(res, "Invalid role", 400);
    if (!email && !mobile)
      return errorResponse(res, "Email or Mobile is required", 400);
    const ADMIN_EMAIL = process.env.EMAIL_ADMIN;
    const ADMIN_MOBILE = process.env.MOBILE_ADMIN;

    if (role !== "admin" && (email === ADMIN_EMAIL || mobile === ADMIN_MOBILE)) {
      return errorResponse(
        res,
        "This account is reserved for admin. You cannot register or login with another role.",
        403
      );
    }
    const existingUser = await Auth.findOne({
      $or: [{ email }, { mobile }],
    });
    if (existingUser && existingUser.role !== role) {
      return errorResponse(
        res,
        `This account is already registered as '${existingUser.role}'. You cannot log in or register as '${role}'.`,
        403
      );
    }

    next();
  } catch (err) {
    return errorResponse(res, "Role validation failed", 500, err);
  }
};
