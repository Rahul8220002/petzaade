import mongoose from "mongoose";
import { T_ShirtCarts } from "../models/tshirt-carts.model.js";
import { Order } from "../models/order.model.js";

export const createTShirtOrderService = async (userId) => {
    const cart = await T_ShirtCarts.aggregate([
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
        {
            $group: {
                _id: {
                    t_shirtId: "$tshirt._id",
                    size: "$items.size"
                },
                price: { $first: "$tshirt.price" },
                quantity: { $sum: 1 },
                subtotal: { $sum: "$tshirt.price" }
            }
        },
        {
            $group: {
                _id: null,
                items: {
                    $push: {
                        t_shirtId: "$_id.t_shirtId",
                        size: "$_id.size",
                        price: "$price",
                        quantity: "$quantity",
                        subtotal: "$subtotal"
                    }
                },
                totalAmount: { $sum: "$subtotal" }
            }
        }
    ]);

    if (!cart.length || !cart[0].items.length) {
        throw new Error("Cart is empty");
    }

    const order = await Order.create({
        userId,
        items: cart[0].items,
        totalAmount: cart[0].totalAmount,
        paymentStatus: "pending",
        orderStatus: "created"
    });

    return {
        orderId: order._id,
        totalAmount: order.totalAmount
    };
};
