import { Breed } from "../models/breed.model.js";


export const createBreedService = async (payload) => {
    const { type, name, status } = payload
    if (!type || !Array.isArray(name) || name.length === 0) {
        throw new Error("type and name array are required");
    }
    const breed = await Breed.create({
        type,
        name,
        status
    });
    return breed;
};


export const getBreedsService = async ({ status, search }) => {
    const query = {};

    if (status) {
        query.status = status;
    }

    if (search) {
        query["name.value"] = { $regex: search, $options: "i" };
    }

    return await Breed.find(query).sort({ createdAt: -1 });
};

export const updateBreedService = async (payload) => {
    const { _id, type, name, status } = payload;

    if (!_id) throw new Error("Breed id is required");

    const updateData = {
        ...(type && { type }),
        ...(Array.isArray(name) && { name }),
        ...(status && { status }),
    };

    if (Object.keys(updateData).length === 0) {
        throw new Error("No valid fields to update");
    }

    const updatedBreed = await Breed.findByIdAndUpdate(
        _id,
        updateData,
        { new: true, runValidators: true }
    );

    if (!updatedBreed) throw new Error("Breed not found");

    return updatedBreed;
};



export const deleteBreedService = async (_id) => {
    const deletedBreed = await Breed.findByIdAndDelete(_id);
    if (!deletedBreed) throw new Error("Breed not found");
    return deletedBreed;
};


export const addMultipleNamesService = async (_id, names) => {
    if (!Array.isArray(names) || names.length === 0) {
        throw new Error("name array is required");
    }

    return await Breed.findByIdAndUpdate(
        _id,
        {
            $addToSet: {
                name: { $each: names }
            }
        },
        { new: true }
    );
};


export const removeSingleNameService = async (_id, value) => {
    if (!_id) throw new Error("Breed id is required");
    if (!value) throw new Error("Name value is required");

    const updatedBreed = await Breed.findByIdAndUpdate(
        _id,
        {
            $pull: {
                name: { value }  
            }
        },
        { new: true }
    );

    if (!updatedBreed) throw new Error("Breed not found");

    return updatedBreed;
};
