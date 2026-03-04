import mongoose from "mongoose";

const authTokenSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Auth",
      required: true
    },
    token: {
      type: String,
      required: true,
      unique: true
    },
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active"
    },
    isdevice: {
      type: String,
      default: null
    },
    blacklist: {
      type: Boolean,
      default: false
    },
    loggedOutAt: {
      type: Date,
      default: null
    }
  },
  { timestamps: true }
);
const AuthToken = mongoose.model("AuthToken", authTokenSchema);

export default AuthToken;
