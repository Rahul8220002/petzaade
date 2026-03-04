import mongoose from "mongoose";
import TShirt from "../models/t-shirt.model.js";

export const createTShirtService = async (data) => {
    try {
        const tshirt = new TShirt({
            name: data?.name,
            description: data?.description,
            price: data?.price,
            status: data?.status,
            size: data?.size,
            image: data?.image,
            color: data?.color,
        });

        await tshirt.save();
        return tshirt;
    } catch (error) {
        throw new Error(error.message);
    }
};

export const UpdatedTShirtService = async (id, data) => {
    try {
        if (!id) {
            throw new Error("TShirt ID is required");
        }

        if (!mongoose.Types.ObjectId.isValid(id)) {
            throw new Error("Invalid TShirt ID");
        }

        const updateData = {};

        if (data?.name) updateData.name = data.name;
        if (data?.description) updateData.description = data.description;
        if (data?.price !== undefined) updateData.price = data.price;
        if (data?.status) updateData.status = data.status;
        if (data?.image) updateData.image = data.image;
        if (data?.color) updateData.color = data.color;
        if (data?.size) updateData.size = data.size;

        const updatedTShirt = await TShirt.findByIdAndUpdate(
            id,
            { $set: updateData },
            { new: true, runValidators: true }
        );

        if (!updatedTShirt) {
            throw new Error("TShirt not found");
        }

        return updatedTShirt;
    } catch (error) {
        throw new Error(error.message);
    }
};

export const getTShirtService = async ({
    status = null,
    search = null,
    _id = null,
    page = 1,
    limit = 25,
} = {}) => {
    try {
        const filter = {};

        if (status) filter.status = status;

        if (_id) {
            if (!mongoose.Types.ObjectId.isValid(_id)) {
                throw new Error("Invalid TShirt ID");
            }
            filter._id = _id;
        }

        if (search) {
            filter.$or = [
                { name: { $regex: search, $options: "i" } },
                { color: { $regex: search, $options: "i" } },
                { size: { $regex: search, $options: "i" } },
            ];
        }

        const pageNumber = Number(page);
        const limitNumber = Number(limit);
        const skip = (pageNumber - 1) * limitNumber;

        const [data, total] = await Promise.all([
            TShirt.find(filter)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limitNumber),
            TShirt.countDocuments(filter),
        ]);

        return {
            data,
            total,
            page: pageNumber,
            limit: limitNumber,
            totalPages: Math.ceil(total / limitNumber),
        };
    } catch (error) {
        throw new Error(error.message);
    }
};

export const deleteTShirtService = async (id) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(id)) {
            throw new Error("Invalid TShirt ID");
        }

        const deleted = await TShirt.findByIdAndDelete(id);

        if (!deleted) {
            throw new Error("TShirt not found");
        }

        return deleted;
    } catch (error) {
        throw new Error(error.message);
    }
};


export const removeTShirtSizeService = async (tShirtId, size) => {
    if (!tShirtId || !size) {

        throw new Error("tShirtId and size are required");
    }
    return await TShirt.findByIdAndUpdate(
        tShirtId,
        {
            $pull: { size: size }
        },
        { new: true }
    );
};