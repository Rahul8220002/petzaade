import mongoose from "mongoose";

const petCategorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  image: {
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
petCategorySchema.index({ name: 1 });
const PetCategory = mongoose.model("PetCategory", petCategorySchema);
export default PetCategory;
