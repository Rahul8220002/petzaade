import mongoose from "mongoose";
import Auth from "../models/auth.model.js";
import { getAddressCoordinate } from "./map.service.js";

export const createAddressService = async (data) => {
    try {
        const { userId, isDefault } = data;


        if (!mongoose.Types.ObjectId.isValid(userId)) {
            throw new Error("Invalid userId");
        }

        const fullAddress = [
            data.city,
            data.state,
            data.country,
        ].filter(Boolean).map(v => v.trim()).join(", ");


        const { lat, lng } = await getAddressCoordinate(fullAddress);

        const addressData = {
            ...data,
            location: {
                type: "Point",
                coordinates: [lng, lat],
            },
        };

        if (isDefault === true) {
            await Auth.updateOne(
                { _id: userId },
                { $set: { "addresses.$[].isDefault": false } }
            );
        }

        const user = await Auth.findByIdAndUpdate(
            userId,
            { $push: { addresses: addressData } },
            { new: true }
        );

        if (!user) throw new Error("User not found");

        return user.addresses[user.addresses.length - 1];

    } catch (error) {
        throw new Error(error.message);
    }
};

// export const updateAddressService = async ({ userId, addressId, data }) => {
//     try {

//         if (!mongoose.Types.ObjectId.isValid(userId)) {
//             throw new Error("Invalid userId");
//         }

//         if (!mongoose.Types.ObjectId.isValid(addressId)) {
//             throw new Error("Invalid addressId");
//         }

//         const updateFields = {};
//         const { lat, lng } = await getAddressCoordinate(fullAddress);
//         // PATCH-style update
//         for (const key in data) {
//             if (key !== "isDefault") {
//                 updateFields[`addresses.$.${key}`] = data[key];
//             }
//         }

//         // Handle isDefault only if sent
//         if (typeof data.isDefault === "boolean") {
//             if (data.isDefault === true) {
//                 await Auth.updateOne(
//                     { _id: userId },
//                     { $set: { "addresses.$[].isDefault": false } }
//                 );
//             }
//             updateFields["addresses.$.isDefault"] = data.isDefault;
//         }

//         if (Object.keys(updateFields).length === 0) {
//             throw new Error("No fields provided to update");
//         }

//         const updatedUser = await Auth.findOneAndUpdate(
//             {
//                 _id: userId,
//                 "addresses._id": addressId,
//             },
//             { $set: updateFields },
//             { new: true }
//         );

//         if (!updatedUser) {
//             throw new Error("Address not found");
//         }

//         return updatedUser.addresses.find(
//             (addr) => addr._id.toString() === addressId
//         );
//     } catch (error) {
//         throw new Error(error.message);
//     }
// };

export const updateAddressService = async ({ userId, addressId, data }) => {
    try {
        if (
            !mongoose.Types.ObjectId.isValid(userId) ||
            !mongoose.Types.ObjectId.isValid(addressId)
        ) {
            throw new Error("Invalid ID");
        }

        const updateFields = {};

        if (data.city || data.state || data.country) {
            const fullAddress = [data.city, data.state, data.country]
                .filter(Boolean)
                .join(", ");

            const { lat, lng } = await getAddressCoordinate(fullAddress);

            updateFields["addresses.$.location"] = {
                type: "Point",
                coordinates: [lng, lat],
            };
        }

        if (data.isDefault === true) {
            await Auth.updateOne(
                { _id: userId },
                { $set: { "addresses.$[].isDefault": false } }
            );
        }

        for (const key in data) {
            updateFields[`addresses.$.${key}`] = data[key];
        }

        const updatedUser = await Auth.findOneAndUpdate(
            { _id: userId, "addresses._id": addressId },
            { $set: updateFields },
            { new: true }
        );

        if (!updatedUser) {
            throw new Error("Address not found");
        }

        return updatedUser.addresses.find(
            (addr) => addr._id.toString() === addressId
        );
    } catch (error) {
        throw new Error(error.message);
    }
};

export const getAddressesService = async ({ userId }) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(userId)) {
            throw new Error("Invalid userId");
        }

        const user = await Auth.findById(userId).select("addresses");

        if (!user) {
            throw new Error("User not found");
        }

        return user.addresses || [];
    } catch (error) {
        throw new Error(error.message);
    }
};

export const removeAddressService = async ({ userId, addressId }) => {
    try {
        if (
            !mongoose.Types.ObjectId.isValid(userId) ||
            !mongoose.Types.ObjectId.isValid(addressId)
        ) {
            throw new Error("Invalid id");
        }

        const user = await Auth.findByIdAndUpdate(
            userId,
            { $pull: { addresses: { _id: addressId } } },
            { new: true }
        );

        if (!user) {
            throw new Error("User not found");
        }

        const hasDefault = user.addresses.some(a => a.isDefault);

        if (!hasDefault && user.addresses.length > 0) {
            user.addresses[0].isDefault = true;
            await user.save();
        }

        return {
            success: true,
            remainingAddresses: user.addresses,
        };
    } catch (error) {
        throw new Error(error.message);
    }
};

