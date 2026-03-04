import mongoose from "mongoose"
import { Carts } from "../models/carts.model.js"
import { Breed } from "../models/breed.model.js";
import { Package } from "../models/package.model.js";

export const cartsCreateService = async (payload) => {
    const { userId, packageId, type, breedName } = payload;

    try {
        const pkg = await Package.findById(packageId);
        if (!pkg) {
            throw new Error("Package not found");
        }

        let cart = await Carts.findOne({ userId });

        // If type is NOT provided → simple add
        if (!type) {

            if (!cart) {
                cart = new Carts({
                    userId,
                    items: [{ packageId }]
                });
            } else {
                const exists = cart.items.some(
                    item => item.packageId.toString() === packageId.toString()
                );

                if (exists) {
                    throw new Error("This package already added");
                }

                cart.items.push({ packageId });
            }

            await cart.save();
            return cart;
        }

        // If type is provided → breed logic
        const breedSize = await Breed.findOne({ type });

        if (!breedSize) {
            throw new Error("Invalid breed size");
        }

        const matchedBreedPrice = pkg.breedPrices.find(
            bp => bp.breedSize.toString() === breedSize._id.toString()
        );

        if (!matchedBreedPrice) {
            throw new Error(`This package does not support ${type}`);
        }

        if (!cart) {
            cart = new Carts({
                userId,
                items: [
                    {
                        packageId,
                        breedPrice: {
                            breedId: breedSize._id,
                            breedType: type,
                            breedName: breedName,
                            price: matchedBreedPrice.price
                        }
                    }
                ]
            });
        } else {
            const exists = cart.items.some(
                item =>
                    item.packageId.toString() === packageId.toString() &&
                    item.breedPrice?.breedType === type
            );

            if (exists) {
                throw new Error("This package already added for this size");
            }

            cart.items.push({
                packageId,
                breedPrice: {
                    breedId: breedSize._id,
                    breedType: type,
                    breedName: breedName,
                    price: matchedBreedPrice.price
                }
            });
        }

        await cart.save();
        return cart;

    } catch (error) {
        throw new Error(error.message);
    }
};

export const getCartService = async (userId) => {
    try {
        const cart = await Carts.aggregate([
            {
                $match: {
                    userId: new mongoose.Types.ObjectId(userId)
                }
            },

            { $unwind: "$items" },

            {
                $lookup: {
                    from: "packages",
                    localField: "items.packageId",
                    foreignField: "_id",
                    as: "package"
                }
            },
            { $unwind: "$package" },

            {
                $project: {
                    cartId: "$_id",
                    userId: 1,

                    item: {
                        _id: "$items._id",
                        packageId: "$items.packageId",
                        quantity: "$items.quantity",
                        breedPrice: "$items.breedPrice",

                        image: "$package.image",
                        name: "$package.name",
                        price: "$package.price",
                        type: "$package.type",
                        description: "$package.description",
                        status: "$package.status",
                        createdAt: "$package.createdAt"
                    }
                }
            },

            {
                $group: {
                    _id: "$cartId",
                    userId: { $first: "$userId" },
                    items: { $push: "$item" }
                }
            }
        ]);

        return cart;
    } catch (error) {
        throw new Error(error.message);
    }
};

export const removeCartItemService = async (userId, itemId) => {
    try {
        const cart = await Carts.findOne({ userId });
        if (!cart) throw new Error("Cart not found");

        cart.items = cart.items.filter(
            item => item._id.toString() !== itemId
        );

        await cart.save();
        return cart;
    } catch (error) {
        throw new Error(error.message);
    }
};

export const clearCartService = async (userId) => {
    try {
        return await Carts.findOneAndUpdate(
            { userId },
            { $set: { items: [] } },
            { new: true }
        );
    } catch (error) {
        throw new Error(error.message);
    }
};