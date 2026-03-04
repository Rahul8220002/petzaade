import Auth from "../models/auth.model.js";
import {
  adminLoginService,
  editProfileService,
  getAllUsersService,
  loginSendOtpService,
  loginVerifyOtpService,
  logoutService,
  registerService,
  updateUserStatusService,
  userProfileService,
  verifyOtpService,
} from "../service/auth.service.js";
import jwt from "jsonwebtoken"
import { errorResponse, successResponse } from "../util/responseHandler.js";
import { sendForgotPasswordEmail } from "../util/mailer.js";
import bcrypt from "bcrypt"

export const registerController = async (req, res) => {
  try {
    const result = await registerService(req.body);
    return successResponse(
      res,
      { mobile: result?.mobile, otp: result?.otp },
      result?.message
    );
  } catch (err) {
    return errorResponse(res, err.message || "Failed to send OTP", 500);
  }
};

export const verifyOtpController = async (req, res) => {
  try {
    const result = await verifyOtpService(req.body);

    if (!result.success) {
      return errorResponse(res, result.message, result.status || 400);
    }
    if (result.already) {
      return successResponse(res, { mobile: result.mobile }, result.message);
    }
    return successResponse(
      res,
      { userId: result.userId, mobile: result.mobile },
      "Registration successful"
    );
  } catch (err) {
    return errorResponse(res, err.message || "OTP verification failed", 500);
  }
};

export const loginSendOtpController = async (req, res) => {
  try {
    const { user, otp } = await loginSendOtpService(req.body);
    return successResponse(
      res,
      { mobile: user?.mobile, otp },
      "OTP sent successfully"
    );
  } catch (err) {
    return errorResponse(res, err.message, 400);
  }
};

export const loginVerifyOtpController = async (req, res) => {
  try {
    const { mobile, otp, fcmToken, device, role, lat, lng } = req.body;
   

    if (!mobile || !otp) {
      return errorResponse(res, "Mobile and OTP are required", 400);
    }

    const { user, token } = await loginVerifyOtpService({
      mobile,
      otp,
      fcmToken,
      device,
      role,
      lat,
      lng
    });

    return successResponse(
      res,
      {
        userId: user._id,
        mobile: user.mobile,
        role: user.role,
        type: user.type,
        token,
      },
      "Login successful"
    );
  } catch (err) {
    return errorResponse(res, err.message || "Login failed", 400);
  }
};

export const adminLoginController = async (req, res) => {
  try {
    const result = await adminLoginService(req.body);
    return successResponse(res, result, "Admin login successful");
  } catch (error) {
    return errorResponse(res, error.message, 401);
  }
};

export const getAllUsersController = async (req, res) => {
  try {
    const data = await getAllUsersService(req.body);
    return successResponse(res, data);
  } catch (err) {
    return errorResponse(res, err.message, 400);
  }
};

export const updateUserStatusController = async (req, res) => {
  try {
    const adminId = req.user?.id;
    if (!adminId) {
      return errorResponse(res, "your not able to perform this action", 400);
    }
    const data = await updateUserStatusService({
      userId: req.body.userId,
      status: req.body.status,
      reason: req.body.reason,
    });
    return successResponse(res, data, "Status updated");
  } catch (err) {
    return errorResponse(res, err.message, 400);
  }
};

export const userProfileController = async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return errorResponse(res, "User not authenticated", 401);
    }
    const data = await userProfileService(userId);
    return successResponse(res, data, "User profile fetched successfully");
  } catch (err) {
    return errorResponse(res, err.message, 400);
  }
};

export const editProfileController = async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return errorResponse(res, "User not authenticated", 401);
    }
    const data = await editProfileService(userId, req.body);
    return successResponse(res, data, "Profile updated successfully");
  } catch (err) {
    return errorResponse(res, err.message, 400);
  }
};

export const forgetpassword = async (req, res) => {
  try {
    const { email } = req.body
    if (!email) {
      return res.status(404).json({ message: "email is required", success: false })
    }
    const findUser = await Auth.findOne({ email: email })
    if (!findUser) {
      return res.status(404).json({ message: "user not found", success: false })
    }
    const token = jwt.sign({
      id: findUser?._id,
      email: findUser?.email
    }, process.env.JWT_SECRET, { expiresIn: "15min" })
    await sendForgotPasswordEmail({
      userEmail: findUser.email,
      name: "Admin",
      resetLink: `${process.env.FRONTEND_URL}/forgot-password/${token}`
    });
    findUser.forgetpass = token
    await findUser.save()
    return res.status(200).json({ message: "forget link send on your email", success: true })

  } catch (error) {
    return res.status(500).json({ message: "Something went wrong", success: false })
  }
}

export const logoutController = async (req, res) => {
  const userId = req.user.id
  const token = req.token

  const result = await logoutService(userId, token)

  res.json(result)
}

export const resetPassword = async (req, res) => {
  try {
    const { token } = req.params
    const { newpassword, confirmPassword } = req.body
    if (!token) {
      return res.status(400).json({
        success: false,
        message: "Token is required",
      });
    }

    if (!newpassword || !confirmPassword) {
      return res.status(402).json({ mesasge: "newPassword or confirmPassword are required", success: false })
    }
    if (newpassword !== confirmPassword) {
      return res.status(402).json({ message: "newPassword or confirmPassword does not match", success: false })
    }
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      if (err.name === "TokenExpiredError") {
        return res.status(401).json({
          success: false,
          message: "Token expired",
        });
      }

      return res.status(401).json({
        success: false,
        message: "Invalid token",
      });
    }
    const user = await Auth.findOne({ forgetpass: token })
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Invalid reset token",
      });
    }
    const hashedPassword = await bcrypt.hash(newpassword, 10);

    user.password = hashedPassword;
    user.forgetpass = null;
    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password reset successful",
    });
  } catch (error) {
    return res.status(500).json({ message: "Something went wrong", success: false })
  }
}