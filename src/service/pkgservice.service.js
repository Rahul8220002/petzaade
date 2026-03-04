import { Package } from "../models/package.model.js";
import { Service } from "../models/service.model.js";

export const createPkgServiceService = async (data) => {
    try {


        const service = new Service({
            name: data?.name,
            status: data?.status,
        });
        await service.save();
        return service;
    } catch (error) {
        throw new Error(error.message);
    }
};

export const UpdatedPkgServiceService = async (id, data) => {
    try {
        if (!id) {
            throw new Error("Package user ID is required");
        }

        const updateData = {
            name: data?.name,
            status: data?.status,

        };

        const updatedservice = await Service.findByIdAndUpdate(
            id,
            { $set: updateData },
            {
                new: true,
                runValidators: true,
            }
        );

        if (!updatedservice) {
            throw new Error("Package user not found");
        }

        return updatedservice;
    } catch (error) {
        throw new Error(error.message);
    }
};


export const getPackageService = async ({
    status = null,
    search = null,
    _id = null,
    page = 1,
    limit = 25,
} = {}) => {
    const filter = {};

    if (status) filter.status = status;

    if (_id) {
        if (!mongoose.Types.ObjectId.isValid(_id)) {
            throw new Error("Invalid pet user id");
        }
        filter._id = _id;
    }

    if (search) {
        filter.$or = [
            { name: { $regex: search, $options: "i" } },

        ];
    }

    const pageNumber = Number(page);
    const limitNumber = Number(limit);
    const skip = (pageNumber - 1) * limitNumber;

    const [data, total] = await Promise.all([
        Service.find(filter)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limitNumber),
        Service.countDocuments(filter),
    ]);

    return {
        data,
        total,
        page: pageNumber,
        limit: limitNumber,
        totalPages: Math.ceil(total / limitNumber),
    };
};

export const deletePkgServiceService = async (id) => {
    const deleted = await Service.findByIdAndDelete(id);
    if (!deleted) {
        throw new Error("Package not found");
    }
    return deleted;
};