import mongoose from "mongoose";
const citySchema = new mongoose.Schema({
  cityName: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    enum: ["1", "0"],
    default: "1",
  },
  pincode: [{
    type: String
  }],
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});
citySchema.index({ cityName: 1 });
const City = mongoose.model("City", citySchema);
export default City;
