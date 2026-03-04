import mongoose from "mongoose";
import { GroomerHelper } from "../models/groomerHelper.model.js";

export const createGroomerHelperService = async (payload) => {
    const { groomerId, name, email, mobile, status } = payload;

    if (!name || !email || !mobile) {
        throw new Error("Required fields are missing");
    }
    const helperCount = await GroomerHelper.countDocuments({ groomerId });

    if (helperCount >= 2) {
        throw new Error("A groomer can have only 2 helpers");
    }

    const helper = await GroomerHelper.create({
        groomerId,
        name,
        email: email.toLowerCase(),
        mobile,
        status: status,
    });

    return helper;
};

export const getGroomerHelpersService = async (query = {}) => {
    const filter = {};

    if (query.groomerId) {
        filter.groomerId = new mongoose.Types.ObjectId(query.groomerId);
    }

    return await GroomerHelper.find(filter)
        .populate("groomerId", "name email mobile")
        .sort({ createdAt: -1 });
};

export const updateGroomerHelperService = async (_id, updateData) => {
    if (updateData.email) {
        updateData.email = updateData.email.toLowerCase();
    }
    const updatedHelper = await GroomerHelper.findByIdAndUpdate(
        _id,
        updateData,
        { new: true }
    );
    if (!updatedHelper) throw new Error("Groomer helper not found");
    return updatedHelper;
};

export const deleteGroomerHelperService = async (_id) => {
    const deleted = await GroomerHelper.findByIdAndDelete(_id);
    if (!deleted) throw new Error("Groomer helper not found");
    return deleted;
};