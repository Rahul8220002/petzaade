import jwt from "jsonwebtoken";
import dotenv from "dotenv";
dotenv.config();

export const generateToken = (data) => {
  try {
    return jwt.sign(
      data,
      process.env.JWT_SECRET,
      { expiresIn: "30d" }
    );
  } catch (error) {
    return null;
  }
};
