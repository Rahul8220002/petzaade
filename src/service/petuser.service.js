import mongoose from "mongoose";
import PetUser from "../models/petuser.model.js";

export const createPetUserService = async (data) => {
    try {
        const petUser = new PetUser({
            petCategoryId: data?.petCategoryId,
            gender: data?.gender,
            name: data?.name,
            Breed: data?.Breed,
            weight: data?.weight,
            age: data?.age,
            aggression: data?.aggression,
            isVaccinated: data?.isVaccinated,
            image: data?.image,
            userId: data?.userId,
        });
        await petUser.save();
        return petUser;
    } catch (error) {
        throw new Error(error.message);
    }
};

export const UpdatedPetUserService = async (id, data) => {
    try {
        if (!id) {
            throw new Error("Pet user ID is required");
        }

        const updateData = {
            petCategoryId: data?.petCategoryId,
            gender: data?.gender,
            Breed: data?.Breed,
            weight: data?.weight,
            name: data?.name,
            age: data?.age,
            aggression: data?.aggression,
            vaccinated: data?.vaccinated,
            image: data?.image,
        };




        const updatedPetUser = await PetUser.findByIdAndUpdate(
            id,
            { $set: updateData },
            {
                new: true,
                runValidators: true,
            }
        );

        if (!updatedPetUser) {
            throw new Error("Pet user not found");
        }

        return updatedPetUser;
    } catch (error) {
        throw new Error(error.message);
    }
};


export const getPetUserService = async ({
    petCategoryId = null,
    gender = null,
    aggression = null,
    weight = null,
    search = null,
    _id = null,
    userId, // 🔥 required
    page = 1,
    limit = 25,
} = {}) => {

    if (!userId) {
        throw new Error("UserId is required");
    }

    const filter = {
        userId: new mongoose.Types.ObjectId(userId),
    };

    if (gender) filter.gender = gender;
    if (petCategoryId) filter.petCategoryId = petCategoryId;
    if (aggression) filter.aggression = aggression;
    if (weight) filter.weight = weight;

    if (_id) {
        if (!mongoose.Types.ObjectId.isValid(_id)) {
            throw new Error("Invalid pet user id");
        }
        filter._id = new mongoose.Types.ObjectId(_id);
    }

    if (search) {
        filter.$or = [
            { gender: { $regex: search, $options: "i" } },
            { aggression: { $regex: search, $options: "i" } },
        ];
    }

    const pageNumber = Number(page);
    const limitNumber = Number(limit);
    const skip = (pageNumber - 1) * limitNumber;

    const pipeline = [
        { $match: filter },

        {
            $lookup: {
                from: "petcategories",
                localField: "petCategoryId",
                foreignField: "_id",
                as: "petCategory",
            },
        },
        {
            $lookup: {
                from: "auths",
                localField: "userId",
                foreignField: "_id",
                as: "userDetails",
            },
        },
        { $unwind: { path: "$userDetails", preserveNullAndEmptyArrays: true } },
        { $unwind: { path: "$petCategory", preserveNullAndEmptyArrays: true } },

        { $sort: { createdAt: -1 } },

        {
            $facet: {
                data: [
                    { $skip: skip },
                    { $limit: limitNumber },
                    {
                        $project: {
                            petCategoryId: 0,
                            userId: 0,
                            __v: 0,
                        },
                    },
                ],
                totalCount: [{ $count: "count" }],
            },
        },
    ];

    const result = await PetUser.aggregate(pipeline);

    const data = result[0]?.data || [];
    const total = result[0]?.totalCount[0]?.count || 0;

    return {
        data,
        total,
        page: pageNumber,
        limit: limitNumber,
        totalPages: Math.ceil(total / limitNumber),
    };
};


export const deletePetUserService = async (id) => {
    const deleted = await PetUser.findByIdAndDelete(id);

    if (!deleted) {
        throw new Error("Pet not found");
    }
    return deleted;
};