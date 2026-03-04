import mongoose from "mongoose";
const tShirtSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  image: {
    type: String,
    required: true,
  },
  size: {
    type: [String],
    enum: ["S", "M", "L", "XL", "XXL"],
    required: true,
  },
  color: {
    type: String,
    required: true,
  },
  price: {
    type: Number,
    required: true,
  },
  quantity: {
    type: String,
    default: "1",
  },
  description: {
    type: String,
  },
  status: {
    type: String,
    enum: ["1", "0"],
    default: "1",
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});
tShirtSchema.index({ name: 1 });
const TShirt = mongoose.model("TShirt", tShirtSchema);
export default TShirt;
