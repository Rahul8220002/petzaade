import Auth from "../models/auth.model.js";
import { generateOtp } from "../job/generateOtp.job.js";
import { sendUserOTP } from "../util/otpHandler.util.js";
import { generateToken } from "../util/token.js";
import dotenv from "dotenv";
import bcrypt from "bcrypt";
import AuthToken from "../models/authToken.model.js";
import { sendStatusUpdateEmail, sendWelcomeEmail } from "../util/mailer.js";
import { smsTemplates } from "../util/smsTemplates.util.js";
import { generateReferralCode } from "../util/globalfunction.js";

dotenv.config();

export const registerService = async (payload) => {
  const { mobile, email, name, role, type, currentLocation, referralCode } = payload;

  if (!mobile) throw new Error("Mobile is required");
  if (!email) throw new Error("Email is required");
  if (!role) throw new Error("Role is required");

  const otp = generateOtp();
  const expOtp = Date.now() + 10 * 60 * 1000;
  const changetolowerCase = email?.toLowerCase()
  // Find user ONLY if all three match
  let user = await Auth.findOne({
    mobile,
    email: changetolowerCase,
    role,
  });

  // If same mobile + email + same role exists
  if (user?.isRegistered === true) {
    return {
      success: true,
      already: true,
      message: "User already registered. Please login.",
    };
  }

  let referrer = null;
  if (!user && referralCode) {
    referrer = await Auth.findOne({ referralCode });
  }

  if (user) {
    user.otp = otp;
    user.expotp = expOtp;
    await user.save();
  } else {
    user = await Auth.create({
      mobile,
      email: changetolowerCase,
      name,
      role,
      type,
      otp,
      expotp: expOtp,
      isRegistered: false,
      currentLocation,
      referredBy: referrer?._id || null,
    });
  }
  await sendUserOTP({
    templateid: "1007573274268589400",
    mobile,
    template: smsTemplates.login_otp,
    data: { otp }
  })
  await sendWelcomeEmail(email, name, role);

  return {
    success: true,
    mobile,
    message: "OTP sent successfully",
  };
};

export const verifyOtpService = async (payload) => {
  const { mobile, otp, email, name, role, type } = payload;
  const changetolowerCase = email?.toLowerCase()
  const user = await Auth.findOne({
    mobile,
    email: changetolowerCase,
    role,
  });

  if (!user) {
    return { success: false, status: 404, message: "User not found" };
  }
  if (user.isRegistered === true || user.isRegistered === "true") {
    return {
      success: false,
      status: 400,
      message: "User already registered. Please login.",
    };
  }

  if (!user?.otp || !user.expotp) {
    return {
      success: false,
      status: 400,
      message: "OTP not found. Please request a new OTP.",
    };
  }

  const isExpired = Date.now() > user.expotp;
  const isInvalid = String(user.otp) !== String(otp);

  if (isInvalid || isExpired) {
    return {
      success: false,
      status: 400,
      message: isExpired ? "OTP expired" : "Invalid OTP",
    };
  }

  await Auth.updateOne(
    { _id: user._id },
    {
      $set: {
        email: changetolowerCase,
        name,
        role,
        type,
        roletype: type,
        isRegistered: true,
        referralCode:
          type === "user"
            ? user.referralCode || generateReferralCode(name)
            : null,
      },
      $unset: {
        otp: "",
        expotp: "",
      },
    }
  );

  if (type === "user" && user.referredBy) {
    const referrer = await Auth.findById(user.referredBy);

    if (referrer && referrer.roletype === "user") {
      referrer.referralCount += 1;

      for (const milestone of REFERRAL_MILESTONES) {
        if (
          referrer.referralCount >= milestone.count &&
          !referrer.unlockedMilestones.includes(milestone.count)
        ) {
          referrer.referralRewards += milestone.reward;
          referrer.unlockedMilestones.push(milestone.count);
        }
      }

      await referrer.save();
    }
  }

  return {
    success: true,
    status: 200,
    message: "Registration successful",
    userId: user._id.toString(),
    mobile,
  };
};

export const loginSendOtpService = async (payload = {}) => {
  const { mobile, role } = payload;

  if (!mobile) throw new Error("Mobile is required");
  if (!role) throw new Error("Role is required");

  const user = await Auth.findOne({ mobile, role });
  if (!user) throw new Error("User not found");

  if (user.role !== role) {
    throw new Error(`This mobile number is not registered as ${role}`);
  }

  if (!user.isRegistered) {
    throw new Error("User is not registered");
  }

  if (user.status !== "1") {
    throw new Error("Your account is inactive");
  }

  const otp = generateOtp(6);
  const expotp = Date.now() + 10 * 60 * 1000;

  await Auth.updateOne(
    { _id: user._id },
    { $set: { otp, expotp } }
  );

  await sendUserOTP({
    templateid: "1007573274268589400",
    mobile,
    template: smsTemplates.login_otp,
    data: { otp }
  })

  return {
    user,
    otp,
  };
};

export const loginVerifyOtpService = async (payload = {}) => {
  const { mobile, otp, fcmToken, device, role, lat, lng } = payload;

  if (!mobile || !otp || !role) {
    throw new Error("Mobile, OTP and role are required");
  }

  const user = await Auth.findOne({ mobile, role });
  if (!user) throw new Error("User not found");

  if (user.otp !== otp) throw new Error("Invalid OTP");
  if (Date.now() > user.expotp) throw new Error("OTP expired");

  const updateData = {
    $unset: { otp: "", expotp: "" }
  };

  // ✅ FCM TOKEN
  if (fcmToken) {
    updateData.$addToSet = {
      fcmTokens: {
        token: fcmToken,
        device: device || "unknown",
        updatedAt: new Date()
      }
    };
  }

  // ✅ GEO LOCATION (ONLY FOR GROOMER)
  if (role === "goomer" && lat && lng) {
    updateData.currentLocation = {
      type: "Point",
      coordinates: [Number(lng), Number(lat)]
    };
    updateData.isOnline = true;
  }

  await Auth.updateOne({ _id: user._id }, updateData);

  const token = generateToken({
    userId: user._id,
    mobile: user.mobile,
    role: user.role,
    type: user.type,
  });

  if (!token) throw new Error("Failed to generate token");

  await AuthToken.create({
    user_id: user._id,
    token,
    status: "active",
    blacklist: false,
    isdevice: device
  });

  return { user, token };
};

export const adminLoginService = async (payload = {}) => {
  const { email, mobile, password } = payload;

  if ((!email && !mobile) || !password) {
    throw new Error("Email or Mobile and Password are required");
  }

  const {
    EMAIL_ADMIN,
    MOBILE_ADMIN
  } = process.env;

  if (!EMAIL_ADMIN || !MOBILE_ADMIN) {
    throw new Error("Admin credentials not configured");
  }

  if (
    (email && email !== EMAIL_ADMIN) ||
    (mobile && mobile !== MOBILE_ADMIN)
  ) {
    throw new Error("Invalid admin credentials");
  }

  let admin = await Auth.findOne({
    role: "admin",
    $or: [{ email: EMAIL_ADMIN }, { mobile: MOBILE_ADMIN }],
  });

  if (!admin) {
    const hashedPassword = await bcrypt.hash(password, 10);

    admin = await Auth.create({
      email: EMAIL_ADMIN,
      mobile: MOBILE_ADMIN,
      password: hashedPassword,
      role: "admin",
      status: 1,
    });
  }

  const isPasswordValid = await bcrypt.compare(password, admin.password);
  if (!isPasswordValid) {
    throw new Error("Invalid password");
  }

  const token = generateToken({
    userId: admin._id,
    role: "admin",
  });

  await AuthToken.create({
    user_id: admin._id,
    token,
    status: "active",
    blacklist: false
  });

  return {
    success: true,
    message: "Admin login successful",
    token,
  };
};

export const getAllUsersService = async ({
  search = "",
  status,
  page = 1,
  limit = 10,
}) => {
  const body = {
    role: { $ne: "admin" },
  };
  if (search) {
    body.$or = [
      { name: { $regex: search, $options: "i" } },
      { email: { $regex: search, $options: "i" } },
      { mobile: { $regex: search, $options: "i" } },
    ];
  }
  if (status !== undefined && status !== "") {
    body.status = status;
  }
  const skip = (page - 1) * limit;
  const [users, total] = await Promise.all([
    Auth.find(body)
      .select("-password -otp -expotp -fcmTokens -unlockedMilestones -currentLocation")
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 }),
    Auth.countDocuments(body),
  ]);
  return {
    success: true,
    data: users,
    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      pages: Math.ceil(total / limit),
    },
  };
};

export const updateUserStatusService = async ({ userId, status, reason }) => {
  const user = await Auth.findById(userId);
  if (!user) throw new Error("User not found");
  const updatedUser = await Auth.findByIdAndUpdate(
    userId,
    {
      status: Number(status),
      reason: reason || null,
      updatedAt: new Date(),
    },
    { new: true }
  );
  await sendStatusUpdateEmail(
    updatedUser.email,
    updatedUser.name,
    updatedUser.status,
    updatedUser.reason || ""
  );
  return {
    success: true,
    message: "User status updated successfully",
    user: updatedUser,
  };
};

export const userProfileService = async (userId) => {
  const user = await Auth.findById(userId).select("-password -otp -expotp");
  if (!user) throw new Error("User not found");
  return user;

};

export const editProfileService = async (userId, profileData) => {
  const user = await Auth.findById(userId);
  if (!user) throw new Error("User not found");
  if (profileData.email) {
    profileData.email = profileData?.email?.trim()?.toLowerCase();
  }
  if (profileData?.password && profileData?.newpassword) {
    const passCompare = await bcrypt.compare(profileData?.password, user.password)
    if (!passCompare) {
      throw new Error("Invaild Password")
    }

    const hashPassword = await bcrypt.hash(
      profileData.newpassword,
      10
    );

    profileData.password = hashPassword;
  }
  const updatedUser = await Auth.findByIdAndUpdate(
    userId,
    { $set: profileData },
    { new: true }
  );

  return updatedUser;
};

export const removeAccountService = async (userId) => {
  const user = await Auth.findById(userId);
  if (!user) throw new Error("User not found");
  await Auth.findByIdAndDelete(userId);
  return {
    success: true,
    message: "User account removed successfully",
  };
};

export const logoutService = async (userId, token) => {
  const authToken = await AuthToken.findOneAndUpdate(
    { user_id: userId, token, blacklist: false },
    {
      $set: {
        blacklist: true,
        loggedOutAt: new Date(),
        status: "inactive"
      }
    },
    { new: true }
  )

  if (!authToken) {
    throw new Error("Invalid or expired token")
  }

  return {
    success: true,
    message: "Logged out successfully"
  }
}