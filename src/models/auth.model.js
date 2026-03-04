import mongoose from "mongoose";

const addressSubSchema = new mongoose.Schema(
  {
    emailAddress: {
      type: String,
      trim: true,
    },
    type: {
      type: String,
      enum: ["Service Address", "Home", "Work", "Other"],
      default: "Service Address",
    },
    addressLine1: {
      type: String,
      required: true,
    },
    addressLine2: {
      type: String,
    },
    city: {
      type: String,
      required: true,
    },
    state: {
      type: String,
      required: true,
    },
    postalCode: {
      type: String,
      required: true,
    },
    country: {
      type: String,
      default: "India",
    },
    location: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point",
      },
      coordinates: {
        type: [Number], // [lng, lat]
        index: "2dsphere",
      },
    },

    isDefault: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true, _id: true }
);


const authSchema = new mongoose.Schema({
  mobile: {
    type: String,
    required: true,
    trim: true,
  },
  otp: {
    type: String,
    trim: true,
    default: ""
  },
  expotp: {
    type: Date,
    default: Date.now,

  },
  email: {
    type: String,

    trim: true,
  },
  name: {
    type: String,
    trim: true,
  },
  role: {
    type: String,
    enum: ["user", "admin", "goomer"],
  },
  isRegistered: {
    type: Boolean,
    default: false
  },
  type: {
    type: String,

  },
  status: {
    type: String,
    enum: ["1", "0"],
    default: "1",
  },
  roletype: {
    type: String,
    enum: ["user", "goomer", "admin"],

  },
  password: {
    type: String,
    // required: true,
  },
  reason: {
    type: String,
    default: "",
  },
  isOnline: {
    type: Boolean,
    default: false,
  },
  isBusy: {
    type: Boolean,
    default: false,
  },
  image: {
    type: String,
    default: "",
  },
  referralCode: {
    type: String,
    default: null
  },

  referredBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Auth",
    default: null,
  },

  referralCount: {
    type: Number,
    default: 0,
  },

  referralRewards: {
    type: Number,
    default: 0,
  },

  unlockedMilestones: {
    type: [Number], // [1,5,10,15]
    default: [],
  },
  currentLocation: {
    type: {
      type: String,
      enum: ["Point"],
    },
    coordinates: {
      type: [Number],
      index: "2dsphere",
    },
  },
  rating: {
    type: Number,
    default: 0,
  },
  wallet: {
    type: Number,
    default: 0,
  },
  fcmTokens: [
    {
      token: String,
      device: String,
      updatedAt: Date
    }
  ],
  forgetpass: { type: String },
  addresses: [addressSubSchema],

}, { timestamps: true });
authSchema.index({ currentLocation: "2dsphere" });

authSchema.index({ "addresses.location": "2dsphere" });
authSchema.index({ mobile: 1, email: 1 });

const Auth = mongoose.model("Auth", authSchema);
export default Auth;
