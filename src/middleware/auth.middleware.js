import jwt from "jsonwebtoken";
import dotenv from "dotenv";
import AuthToken from "../models/authToken.model.js";
import { errorResponse } from "../util/responseHandler.js";

dotenv.config();

export const authMiddleware = (options = {}) => {
  return async (req, res, next) => {
    try {
      const authHeader = req.headers.authorization;

      let token;
      let decoded;
      if (!authHeader)
        return errorResponse(res, "Authorization token missing", 401);
      token = authHeader.startsWith("Bearer ")
        ? authHeader.split(" ")[1]
        : authHeader;

      try {
        decoded = jwt.verify(token, process.env.JWT_SECRET);
      } catch (err) {
        return errorResponse(res, "Token invalid or expired", 401, err);
      }


      const tokenRecord = await AuthToken.findOne({
        user_id: decoded.userId,
        token,
        status: "active",
        blacklist: false
      });

      if (!tokenRecord) {
        return errorResponse(res, "Session invalid or logged out", 401);
      }

      req.user = {
        id: decoded.userId,
        role: decoded.role,
      };
      req.token = token
      if (options.requireAdmin && decoded.role !== "admin")
        return errorResponse(res, "Admin access required", 403);
      if (options.requireSeller && decoded.role !== "goomer")
        return errorResponse(res, "Seller access required", 403);
      if (options.requireCustomer && decoded.role !== "user")
        return errorResponse(res, "Customer access required", 403);
      if (options.allow && !options.allow.includes(decoded.role)) {
        return errorResponse(res, "Access denied", 403);
      }
      return next();
    } catch {
      return errorResponse(res, "Unauthorized: Invalid token", 401);
    }
  };
};

