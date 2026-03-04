import mongoose from "mongoose";
import PetCategory from "../models/pet.Category.model.js";

export const createOrUpdateCategoryService = async ({
    _id,
    name,
    image,
    status
}) => {

    if (!_id && !name?.trim()) {
        throw new Error("Category name is required");
    }


    // -------- UPDATE --------
    if (_id) {
        const updateData = {
            ...(name?.trim() && { name: name.trim() }),
            ...(image !== undefined && { image }),
            ...(status !== undefined && { status }),
        };

        const updated = await PetCategory.findByIdAndUpdate(
            _id,
            updateData,
            { new: true }
        );

        if (!updated) throw new Error("Category not found");
        return updated;
    }

    // -------- CREATE --------
    return await PetCategory.create({
        name: name.trim(),
        image,
        status,
    });
};

export const getAllCategorieService = async ({
    status,
    name,
    search,
    _id,
    page = 1,
    limit = 25,
}) => {
    const filter = {};

    if (status) {
        filter.status = status;
    }

    if (name) {
        filter.name = name;
    }

    if (_id) {
        if (!mongoose.Types.ObjectId.isValid(_id)) {
            throw new Error("Invalid category id");
        }
        filter._id = _id;
    }

    if (search) {
        filter.name = { $regex: search, $options: "i" };
    }

    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
        PetCategory.find(filter)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(Number(limit)),
        PetCategory.countDocuments(filter),
    ]);

    return {
        data,
        total,
        page: Number(page),
        limit: Number(limit),
    };
};

export const getCategoryByIdService = async (id) => {
    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new Error("Invalid category ID");
    }

    const category = await PetCategory.findById(id);

    if (!category) {
        throw new Error("Category not found");
    }

    return category;
};

export const deleteCategoryService = async (id) => {
    const deleted = await PetCategory.findByIdAndDelete(id);

    if (!deleted) {
        throw new Error("Category not found");
    }

    return deleted;
};