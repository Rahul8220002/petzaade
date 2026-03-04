import mongoose from "mongoose";
import { Package } from "../models/package.model.js";
import { fetchLocationFromLatLng } from "../util/location.util.js";

export const createPackageService = async (data) => {
    try {

        if (data?.type === "cat" && !data?.price) {
            throw new Error("price is required for cat");
        }

        if (data?.type === "dog" || data?.type === "other") {

            if (
                !Array.isArray(data?.breedPrices) ||
                data.breedPrices.length === 0
            ) {
                throw new Error(
                    "breedPrices is required for dog and other"
                );
            }

            data.breedPrices.forEach((item) => {
                if (!item.breedSize || !item.price) {
                    throw new Error(
                        "Each breedPrices item must have breedSize and price"
                    );
                }
            });
            // const findCatgory = await Category.findById(data?.categoryId);
            //  if (!findCatgory.ty) {

        } else if (data?.type === "cat") {

            if (data?.breedPrices && data.breedPrices.length > 0) {
                throw new Error("breedPrices is not allowed for cat");
            }

            data.breedPrices = [];
        }


        const packages = new Package({
            name: data?.name,
            type: data?.type,
            description: data?.description,
            price: data?.price,
            status: data?.status,
            cityId: data?.cityId,
            image: data?.image,
            breedPrices: data?.breedPrices,
            serviceId: data?.serviceId,
            categoryId: data?.categoryId,
            colour1: data?.colour1,
            colour2: data?.colour2
        });
        await packages.save();
        return packages;
    } catch (error) {
        throw new Error(error.message);
    }
};

export const UpdatedPackageService = async (id, data) => {
    try {
        if (!id) {
            throw new Error("Package ID is required");
        }

        const updateQuery = {};
        const setData = {};

        // --------- Normal fields ----------
        if (data?.name) setData.name = data.name;
        if (data?.description) setData.description = data.description;
        if (data?.price !== undefined) setData.price = data.price;
        if (data?.status) setData.status = data.status;
        if (data?.image) setData.image = data.image;
        if (data?.breedPrices) setData.breedPrices = data.breedPrices;
        if (data?.cityId) setData.cityId = data.cityId;
        if (data?.serviceId) setData.serviceId = data.serviceId;
        if (data?.categoryId) setData.categoryId = data.categoryId;
        if (data?.colour1) setData.colour1 = data.colour1;
        if (data?.colour2) setData.colour2 = data.colour2;

        if (Object.keys(setData).length > 0) {
            updateQuery.$set = setData;
        }

        // --------- Add service ----------
        if (data?.addServiceId) {
            updateQuery.$addToSet = {
                serviceId: data.addServiceId,
            };
        }

        // --------- Remove service ----------
        if (data?.removeServiceId) {
            updateQuery.$pull = {
                serviceId: data.removeServiceId,
            };
        }

        const updatedPackage = await Package.findByIdAndUpdate(
            id,
            updateQuery,
            {
                new: true,
                runValidators: true,
            }
        );

        if (!updatedPackage) {
            throw new Error("Package not found");
        }

        return updatedPackage;
    } catch (error) {
        throw new Error(error.message);
    }
};

export const getPackageService = async ({
    status = null,
    search = null,
    _id = null,
    lat,
    long,
    categoryId,
    page = 1,
    limit = 25,
} = {}) => {
    const matchStage = {};

    if (status) matchStage.status = status;

    if (_id) {
        if (!mongoose.Types.ObjectId.isValid(_id)) {
            throw new Error("Invalid package id");
        }
        matchStage._id = new mongoose.Types.ObjectId(_id);
    }

    if (categoryId) {
        if (!mongoose.Types.ObjectId.isValid(categoryId)) {
            throw new Error("Invalid categoryId id");
        }
        matchStage.categoryId = new mongoose.Types.ObjectId(categoryId);
    }

    if (search) {
        matchStage.$or = [
            { name: { $regex: search, $options: "i" } },
        ];
    }
    let pincode = null;

    if (lat && long) {
        const locationreturn = await fetchLocationFromLatLng(lat, long);
        pincode = locationreturn?.address?.pincode || null;
    }

    const pageNumber = Number(page);
    const limitNumber = Number(limit);
    const skip = (pageNumber - 1) * limitNumber;

    const pipeline = [
        { $match: matchStage },

        {
            $lookup: {
                from: "services",
                localField: "serviceId",
                foreignField: "_id",
                as: "services",
            },
        },
        {
            $lookup: {
                from: "petcategories",
                localField: "categoryId",
                foreignField: "_id",
                as: "category",
            },
        },

        {
            $unwind: {
                path: "$category",
                preserveNullAndEmptyArrays: true,
            },
        },
        {
            $lookup: {
                from: "cities",
                localField: "cityId",
                foreignField: "_id",
                as: "cityName",
            },
        },

        {
            $unwind: {
                path: "$cityName",
                preserveNullAndEmptyArrays: true,
            },
        },
    ];

    if (pincode) {
        pipeline.push(
            {
                $lookup: {
                    from: "cities",
                    let: {
                        pkgCityId: "$cityId",
                        userPincode: pincode
                    },
                    pipeline: [
                        {
                            $match: {
                                status: "1",
                                $expr: {
                                    $and: [
                                        { $eq: ["$_id", "$$pkgCityId"] },
                                        { $ne: ["$$userPincode", null] },
                                        {
                                            $in: [
                                                "$$userPincode",
                                                {
                                                    $cond: {
                                                        if: { $isArray: "$pincode" },
                                                        then: "$pincode",
                                                        else: []
                                                    }
                                                }
                                            ]
                                        }
                                    ]
                                }
                            }
                        }
                    ],
                    as: "cityName"
                }
            },
            {
                $unwind: {
                    path: "$cityName",
                    preserveNullAndEmptyArrays: false // 🔥 IMPORTANT
                }
            },
        )
    } else {
        pipeline.push(
            {
                $lookup: {
                    from: "cities",
                    localField: "cityId",
                    foreignField: "_id",
                    as: "cityName"
                }
            },
            {
                $unwind: {
                    path: "$cityName",
                    preserveNullAndEmptyArrays: true
                }
            }
        );
    }

    pipeline.push(
        {
            $unwind: {
                path: "$breedPrices",
                preserveNullAndEmptyArrays: true,
            },
        },
        {
            $lookup: {
                from: "breeds",
                localField: "breedPrices.breedSize",
                foreignField: "_id",
                as: "breedDetails",
            },
        },
        {
            $unwind: {
                path: "$breedDetails",
                preserveNullAndEmptyArrays: true,
            },
        },
        {
            $group: {
                _id: "$_id",
                doc: { $first: "$$ROOT" },
                breedPrices: {
                    $push: {
                        breedId: "$breedDetails._id",
                        breedType: "$breedDetails.type",
                        breedNames: {
                            $map: {
                                input: "$breedDetails.name",
                                as: "n",
                                in: "$$n.value"
                            }
                        },
                        price: "$breedPrices.price",
                    },
                },
            },
        },
        {
            $addFields: {
                "doc.breedPrices": {
                    $filter: {
                        input: "$breedPrices",
                        as: "bp",
                        cond: { $ne: ["$$bp.breedId", null] },
                    },
                },
            },
        },
        { $replaceRoot: { newRoot: "$doc" } },

        { $sort: { createdAt: -1 } },

        {
            $facet: {
                data: [
                    { $skip: skip },
                    { $limit: limitNumber },
                    {
                        $project: {
                            cityId: 0,
                            serviceId: 0,
                            __v: 0,
                        },
                    },
                ],
                totalCount: [{ $count: "count" }],
            },
        }
    );
    const result = await Package.aggregate(pipeline);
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

export const deletePackageService = async (id) => {
    const deleted = await Package.findByIdAndDelete(id);

    if (!deleted) {
        throw new Error("Package not found");
    }

    return deleted;
};

export const removeServiceFromPackageService = async ({
    packageId,
    serviceId,
}) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(packageId)) {
            throw new Error("Invalid packageId");
        }

        if (!mongoose.Types.ObjectId.isValid(serviceId)) {
            throw new Error("Invalid serviceId");
        }

        const updatedPackage = await Package.findByIdAndUpdate(
            packageId,
            {
                $pull: { serviceId: serviceId },
            },
            { new: true }
        );

        if (!updatedPackage) {
            throw new Error("Package not found");
        }

        return updatedPackage;
    } catch (error) {
        throw new Error(error.message);
    }
};