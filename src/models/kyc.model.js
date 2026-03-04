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
    complete: {
      type: Boolean,
      default: false,
    }
  },
  { timestamps: true, _id: true }
);

const kycSchema = new mongoose.Schema({
  goomerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Auth",
    required: true,
  },

  personalDetails: {
    fullName: {
      type: String,
    },
    mobile: {
      type: String,
    },
    email: {
      type: String,
    },
    dateOfBirth: {
      type: String,
    },
    gender: {
      type: String,
      enum: ["male", "female", "other"],
    },
    complete: {
      type: Boolean,
      default: false,
    },
  },
  idProof: {
    aadhar: {
      type: String,
    },
    pan: {
      type: String,
    },
    aadharDetails: {
      type: String,
    },
    aadharStatus: {
      type: String,
      enum: ["pending", "verified", "rejected"],
      default: "pending",
    },
    panDetails: {
      type: String,
    },
    complete: {
      type: Boolean,
      default: false,
    },
  },
  bankDetails: {
    accountHolderName: {
      type: String,
    },
    accountNumber: {
      type: String,
    },
    ifscCode: {
      type: String,
    },
    bankName: {
      type: String,
    },
    complete: {
      type: Boolean,
      default: false,
    },

  },
  liveimageProof: {
    frontImage: {
      type: String,
      default: null,
    },
    complete: {
      type: Boolean,
      default: false,
    }
  },
  livevideoProof: {
    video: {
      type: String,
      default: null,
    },
    complete: {
      type: Boolean,
      default: false,
    }
  },
  equipments: {
    equipmentsVideo: {
      type: String,
      default: null,
    },
    complete: {
      type: Boolean,
      default: false,
    }
  },
  complete: {
    type: Boolean,
    default: false,
  },
  kycStatus: {
    type: String,
    enum: ["pending", "submitted", "verified", "rejected"],
    default: "pending",
  },
  kycReminderCount: {
    type: Number,
    default: 0
  },
  kycLastReminderAt: {
    type: Date
  },
  remark: {
    type: String,
  },

  addresses: addressSubSchema,
}, { timestamps: true });

const KYC = mongoose.model("KYC", kycSchema);
export default KYC;
