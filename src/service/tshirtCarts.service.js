import mongoose from "mongoose";
import { T_ShirtCarts } from "../models/tshirt-carts.model.js";

const addToTShirtCartService = async ({ userId, t_shirtId, size }) => {
    const tshirtIds = Array.isArray(t_shirtId) ? t_shirtId : [t_shirtId];

    let cart = await T_ShirtCarts.findOne({ userId });

    const itemsToAdd = tshirtIds.map(id => ({
        t_shirtId: new mongoose.Types.ObjectId(id),
        size: size || null
    }));

    if (!cart) {
        await T_ShirtCarts.create({
            userId,
            items: itemsToAdd
        });
    } else {
        cart.items.push(...itemsToAdd);
        await cart.save();
    }

    // 🔹 calculate cart with quantity + size
    const calculatedCart = await T_ShirtCarts.aggregate([
        { $match: { userId: new mongoose.Types.ObjectId(userId) } },
        { $unwind: "$items" },
        {
            $lookup: {
                from: "tshirts",
                localField: "items.t_shirtId",
                foreignField: "_id",
                as: "tshirt"
            }
        },
        { $unwind: "$tshirt" },

        // group by t-shirt + size to calculate quantity
        {
            $group: {
                _id: { tshirtId: "$tshirt._id", size: "$items.size" },
                name: { $first: "$tshirt.name" },
                price: { $first: "$tshirt.price" },
                image: { $first: "$tshirt.image" },
                size: { $first: "$items.size" },
                quantity: { $sum: 1 },
                subtotal: { $sum: "$tshirt.price" }
            }
        },
        {
            $group: {
                _id: null,
                items: {
                    $push: {
                        t_shirtId: "$_id.tshirtId",
                        name: "$name",
                        price: "$price",
                        image: "$image",
                        size: "$size",
                        quantity: "$quantity",
                        subtotal: "$subtotal"
                    }
                },
                totalAmount: { $sum: "$subtotal" }
            }
        }
    ]);

    return {
        message: "T-shirt(s) added to cart",
        cart: calculatedCart.length
            ? calculatedCart[0]
            : { items: [], totalAmount: 0 }
    };
};

const removeFromTShirtCartService = async ({ userId, t_shirtId, size }) => {
    const cart = await T_ShirtCarts.findOne({ userId });

    if (!cart) {
        throw new Error("Cart not found");
    }
    const index = cart.items.findIndex(
        item =>
            item.t_shirtId.toString() === t_shirtId.toString() &&
            item.size === size
    );
    if (index === -1) {
        return {
            message: "Item not found in cart",
            cart
        };
    }

    // remove ONLY ONE quantity
    cart.items.splice(index, 1);
    await cart.save();
    return {
        message: "T-shirt removed from cart",
        cart
    };
};

const getTShirtCartService = async (userId) => {
    const cart = await T_ShirtCarts.aggregate([
        {
            $match: {
                userId: new mongoose.Types.ObjectId(userId)
            }
        },
        {
            $lookup: {
                from: "auths",
                localField: "userId",
                foreignField: "_id",
                as: "user"
            }
        },
        {
            $unwind: {
                path: "$user",
                preserveNullAndEmptyArrays: true
            }
        },
        {
            $unwind: "$items"
        },
        {
            $lookup: {
                from: "tshirts",
                localField: "items.t_shirtId",
                foreignField: "_id",
                as: "tshirt"
            }
        },
        {
            $unwind: "$tshirt"
        },
        {
            $group: {
                _id: { tshirtId: "$tshirt._id", size: "$items.size" },
                name: { $first: "$tshirt.name" },
                price: { $first: "$tshirt.price" },
                image: { $first: "$tshirt.image" },
                size: { $first: "$items.size" },
                quantity: { $sum: 1 },
                subtotal: { $sum: "$tshirt.price" }
            }
        },
        {
            $group: {
                _id: null,
                items: {
                    $push: {
                        t_shirtId: "$_id.tshirtId",
                        name: "$name",
                        price: "$price",
                        image: "$image",
                        size: "$size",
                        quantity: "$quantity",
                        subtotal: "$subtotal"
                    }
                },
                totalAmount: { $sum: "$subtotal" }
            }
        }
    ]);


    if (!cart.length) {
        return {
            message: "Cart is empty",
            items: [],
            totalAmount: 0
        };
    }

    return {
        message: "Cart fetched successfully",
        cart: cart
    };
};

export { addToTShirtCartService, removeFromTShirtCartService, getTShirtCartService };