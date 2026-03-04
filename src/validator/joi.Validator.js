import Joi from "joi";
import mongoose from "mongoose";

const objectId = Joi.string().custom((value, helpers) => {
    if (!mongoose.Types.ObjectId.isValid(value)) {
        return helpers.message(`'${helpers.state.path.join(".")}' must be a valid ObjectId`);
    }
    return value;
}, "ObjectId validation");

// ---------------------------------create package Validator ---------------------------------
export const packageValidator = Joi.object({
    name: Joi.string()
        .trim()
        .required()
        .messages({
            "string.base": "name must be a string",
            "any.required": "name is required",
            "string.empty": "name cannot be empty",
        }),

    description: Joi.string()
        .trim()
        .optional()
        .messages({
            "string.base": "description must be a string",
        }),
    price: Joi.number()
        .optional()
        .messages({
            "string.base": "price must be a number",
        }),
    type: Joi.string()
        .trim()
        .required()
        .messages({
            "string.base": "type must be a string",
        }),
    breedPrices: Joi.array()
        .items(
            Joi.object({
                breedSize: Joi.string(),
                price: Joi.number()
                    .required()
                    .messages({
                        "number.base": "price must be a number",
                        "any.required": "price is required",
                    }),
            })
        )
        .optional()
        .messages({
            "array.base": "breedPrices must be an array",
        }),

    status: Joi.string()
        .valid("0", "1")
        .optional()
        .messages({
            "any.only": "status '{#value}' is not allowed. Allowed values are 0 or 1",
            "string.base": "status must be a string",
        }),

    image: Joi.string()
        .optional()
        .messages({
            "string.base": "image must be a string",
        }),
    colour1: Joi.string()
        .optional()
        .messages({
            "string.base": "colour1 must be a string",
        }),

    colour2: Joi.string()
        .optional()
        .messages({
            "string.base": "colour2 must be a string",
        }),

    cityId: objectId.optional(),
    categoryId: Joi.string().trim().optional(),

    serviceId: Joi.array()
        .items(objectId.required())
        .required()
        .messages({
            "array.base": "serviceId must be an array",
            "any.required": "serviceId is required",
        }),
})

// --------------------------------Update package validator --------------------------
export const packageUpdateValidator = Joi.object({
    name: Joi.string()
        .trim()
        .optional()
        .messages({
            "string.base": "name must be a string",
            "string.empty": "name cannot be empty",
        }),
    _id: Joi.string()
        .trim()
        .optional(),
    categoryId: Joi.string().trim().optional(),
    description: Joi.string()
        .trim()
        .optional()
        .messages({
            "string.base": "description must be a string",
        }),
    price: Joi.number()
        .optional()
        .messages({
            "string.base": "price must be a number",
        }),
    type: Joi.string()
        .trim()
        .optional()
        .messages({
            "string.base": "type must be a string",
        }),
    breedPrices: Joi.array()
        .items(
            Joi.object({
                breedSize: Joi.string(),
                price: Joi.number()
                    .required()
                    .messages({
                        "number.base": "price must be a number",
                        "any.required": "price is required",
                    }),
            })
        )
        .optional()
        .messages({
            "array.base": "breedPrices must be an array",
        }),

    status: Joi.string()
        .valid("0", "1")
        .optional()
        .messages({
            "any.only": "status '{#value}' is not allowed. Allowed values are 0 or 1",
            "string.base": "status must be a string",
        }),

    image: Joi.string()
        .optional()
        .messages({
            "string.base": "image must be a string",
        }),
    colour1: Joi.string()
        .optional()
        .messages({
            "string.base": "colour1 must be a string",
        }),

    colour2: Joi.string()
        .optional()
        .messages({
            "string.base": "colour2 must be a string",
        }),
    cityId: objectId.optional(),

    serviceId: Joi.array()
        .items(objectId.required())
        .optional()
        .messages({
            "array.base": "serviceId must be an array",
        }),
}).min(1)

//----------------------------------- Create service Validator ------------------------
export const serviceValidator = Joi.object({
    name: Joi.string()
        .trim()
        .required()
        .messages({
            "string.base": "name must be a string",
            "string.empty": "name cannot be empty",
            "any.required": "name is required",
        }),

    categoryId: Joi.string().trim().optional(),
    status: Joi.string()
        .valid("0", "1")
        .optional()
        .messages({
            "string.base": "status must be a string",
            "any.only": "status '{#value}' is not allowed. Allowed values are 0 or 1",
        }),
});

//----------------------------------- Update service Validator ------------------------
export const serviceUpdateValidator = Joi.object({
    name: Joi.string()
        .trim()
        .optional()
        .messages({
            "string.base": "name must be a string",
            "string.empty": "name cannot be empty",
        }),
    _id: Joi.string()
        .trim()
        .optional(),
    categoryId: Joi.string().trim().optional(),
    status: Joi.string()
        .valid("0", "1")
        .optional()
        .messages({
            "string.base": "status must be a string",
            "any.only": "status '{#value}' is not allowed. Allowed values are 0 or 1",
        }),
});

//----------------------------------- Pet-User Validator ----------------------------------------
export const petUserValidator = Joi.object({
    petCategoryId: objectId
        .required()
        .messages({
            "any.required": "petCategoryId is required",
        }),

    name: Joi.string()
        .trim()
        .optional()
        .messages({
            "string.base": "name must be a string",
        }),

    gender: Joi.string()
        .valid("male", "female")
        .required()
        .messages({
            "string.base": "gender must be a string",
            "any.only": "gender '{#value}' is not allowed. Allowed values are male or female",
            "any.required": "gender is required",
        }),

    Breed: Joi.string()
        .optional()
        .messages({
            "string.base": "Breed must be a string",
        }),

    age: Joi.number()
        .min(0)
        .required()
        .messages({
            "number.base": "age must be a number",
            "number.min": "age cannot be negative",
            "any.required": "age is required",
        }),

    weight: Joi.number()
        .min(0)
        .required()
        .messages({
            "number.base": "weight must be a number",
            "number.min": "weight cannot be negative",
            "any.required": "weight is required",
        }),

    aggression: Joi.string()
        .valid("low", "medium", "high")
        .required()
        .messages({
            "string.base": "aggression must be a string",
            "any.only":
                "aggression '{#value}' is not allowed. Allowed values are low, medium, high",
            "any.required": "aggression is required",
        }),

    isVaccinated: Joi.boolean()
        .required()
        .messages({
            "boolean.base": "isVaccinated must be a boolean",
            "any.required": "isVaccinated is required",
        }),

    image: Joi.string()
        .optional()
        .messages({
            "string.base": "image must be a string",
        }),

});

//=================================== Update pet-User Validator =================================== 
export const petUserUpdateValidator = Joi.object({
    petCategoryId: objectId.optional(),

    name: Joi.string()
        .trim()
        .optional()
        .messages({
            "string.base": "name must be a string",
        }),

    _id: Joi.string()
        .trim()
        .optional(),

    gender: Joi.string()
        .valid("male", "female")
        .optional()
        .messages({
            "string.base": "gender must be a string",
            "any.only": "gender '{#value}' is not allowed. Allowed values are male or female",
        }),

    Breed: Joi.string()
        .optional()
        .messages({
            "string.base": "Breed must be a string",
        }),

    age: Joi.number()
        .min(0)
        .optional()
        .messages({
            "number.base": "age must be a number",
            "number.min": "age cannot be negative",
        }),

    weight: Joi.number()
        .min(0)
        .optional()
        .messages({
            "number.base": "weight must be a number",
            "number.min": "weight cannot be negative",
        }),

    aggression: Joi.string()
        .valid("low", "medium", "high")
        .optional()
        .messages({
            "string.base": "aggression must be a string",
            "any.only":
                "aggression '{#value}' is not allowed. Allowed values are low, medium, high",
        }),

    isVaccinated: Joi.boolean()
        .optional()
        .messages({
            "boolean.base": "isVaccinated must be a boolean",
        }),

    image: Joi.string()
        .optional()
        .messages({
            "string.base": "image must be a string",
        }),

    userId: objectId.optional(),
});

//==================================== T-shirt create Validator =====================================
export const tShirtValidator = Joi.object({
    name: Joi.string()
        .trim()
        .required()
        .messages({
            "string.base": "name must be a string",
            "string.empty": "name cannot be empty",
            "any.required": "name is required",
        }),

    image: Joi.string()
        .required()
        .messages({
            "string.base": "image must be a string",
            "any.required": "image is required",
        }),

    size: Joi.array()
        .items(
            Joi.string().valid("S", "M", "L", "XL", "XXL")
        )
        .required()
        .messages({
            "array.base": "size must be an array",
            "any.required": "size is required",
            "any.only": "size contains invalid value",
        }),

    color: Joi.string()
        .required()
        .messages({
            "string.base": "color must be a string",
            "any.required": "color is required",
        }),

    price: Joi.number()
        .required()
        .messages({
            "number.base": "price must be a number",
            "any.required": "price is required",
        }),

    description: Joi.string()
        .optional()
        .messages({
            "string.base": "description must be a string",
        }),

    status: Joi.string()
        .valid("0", "1")
        .optional()
        .messages({
            "string.base": "status must be a string",
            "any.only": "status '{#value}' is not allowed. Allowed values are 0 or 1",
        }),
});

//====================================== T-shirt Update validator ====================================
export const tShirtUpdateValidator = Joi.object({
    name: Joi.string()
        .trim()
        .optional()
        .messages({
            "string.base": "name must be a string",
            "string.empty": "name cannot be empty",
        }),
    _id: Joi.string()
        .trim()
        .optional(),

    image: Joi.string()
        .optional()
        .messages({
            "string.base": "image must be a string",
        }),

    size: Joi.array()
        .items(
            Joi.string().valid("S", "M", "L", "XL", "XXL")
        )
        .optional()
        .messages({
            "array.base": "size must be an array",
            "any.only": "size contains invalid value",
        }),

    color: Joi.string()
        .optional()
        .messages({
            "string.base": "color must be a string",
        }),

    price: Joi.number()
        .optional()
        .messages({
            "number.base": "price must be a number",
        }),

    description: Joi.string()
        .optional()
        .messages({
            "string.base": "description must be a string",
        }),

    status: Joi.string()
        .valid("0", "1")
        .optional()
        .messages({
            "string.base": "status must be a string",
            "any.only": "status '{#value}' is not allowed. Allowed values are 0 or 1",
        }),
});

//====================================== create-city-validator =======================================
export const cityValidator = Joi.object({
    cityName: Joi.string()
        .trim()
        .required()
        .messages({
            "string.base": "cityName must be a string",
            "string.empty": "cityName cannot be empty",
            "any.required": "cityName is required",
        }),
    pincode: Joi.array()
        .min(1)
        .required()
        .messages({
            "string.base": "pincode must be a array",
            "string.empty": "pincode cannot be empty",
            "any.required": "pincode is required",
        }),
    status: Joi.string()
        .valid("0", "1")
        .optional()
        .messages({
            "string.base": "status must be a string",
            "any.only": "status '{#value}' is not allowed. Allowed values are 0 or 1",
        }),
});

//======================================= Update-city- validator======================================
export const cityUpdateValidator = Joi.object({
    cityName: Joi.string()
        .trim()
        .optional()
        .messages({
            "string.base": "cityName must be a string",
            "string.empty": "cityName cannot be empty",
        }),
    pincode: Joi.array()
        .optional()
        .messages({
            "string.base": "pincode must be a array",
            "string.empty": "pincode cannot be empty",
            "any.required": "pincode is required",
        }),
    _id: Joi.string().
        trim().
        optional(),

    status: Joi.string()
        .valid("0", "1")
        .optional()
        .messages({
            "string.base": "status must be a string",
            "any.only": "status '{#value}' is not allowed. Allowed values are 0 or 1",
        }),
});

//======================================= Create pet-Category Validator ===============================
export const petCategoryValidator = Joi.object({
    name: Joi.string()
        .trim()
        .required()
        .messages({
            "string.base": "name must be a string",
            "string.empty": "name cannot be empty",
            "any.required": "name is required",
        }),

    image: Joi.string()
        .optional()
        .messages({
            "string.base": "image must be a string",
        }),

    status: Joi.string()
        .valid("0", "1")
        .optional()
        .messages({
            "string.base": "status must be a string",
            "any.only": "status '{#value}' is not allowed. Allowed values are 0 or 1",
        }),
});

//======================================== Update pet-category Validator================================
export const petCategoryUpdateValidator = Joi.object({
    name: Joi.string()
        .trim()
        .optional()
        .messages({
            "string.base": "name must be a string",
            "string.empty": "name cannot be empty",
        }),
    _id: Joi.string().trim().optional(),

    image: Joi.string()
        .optional()
        .messages({
            "string.base": "image must be a string",
        }),

    status: Joi.string()
        .valid("0", "1")
        .optional()
        .messages({
            "string.base": "status must be a string",
            "any.only": "status '{#value}' is not allowed. Allowed values are 0 or 1",
        }),
});

//================================== create Term & condition Validator =================================
export const termAndConditionValidator = Joi.object({
    Title: Joi.string()
        .trim()
        .required()
        .messages({
            "string.base": "Title must be a string",
            "string.empty": "Title cannot be empty",
            "any.required": "Title is required",
        }),

    slug: Joi.string()
        .optional()
        .messages({
            "string.base": "slug must be a string",
        }),

    Image: Joi.string()
        .optional()
        .messages({
            "string.base": "Image must be a string",
        }),

    Content: Joi.string()
        .optional()
        .messages({
            "string.base": "Content must be a string",
        }),

    status: Joi.string()
        .valid("0", "1")
        .optional()
        .messages({
            "string.base": "status must be a string",
            "any.only": "status '{#value}' is not allowed. Allowed values are 0 or 1",
        }),
});

//================================== update Term & condition Validator ==================================
export const termAndConditionUpdateValidator = Joi.object({
    Title: Joi.string()
        .trim()
        .optional()
        .messages({
            "string.base": "Title must be a string",
            "string.empty": "Title cannot be empty",
        }),
    _id: Joi.string().trim().optional(),

    slug: Joi.string()
        .optional()
        .messages({
            "string.base": "slug must be a string",
        }),

    Image: Joi.string()
        .optional()
        .messages({
            "string.base": "Image must be a string",
        }),

    Content: Joi.string()
        .optional()
        .messages({
            "string.base": "Content must be a string",
        }),

    status: Joi.string()
        .valid("0", "1")
        .optional()
        .messages({
            "string.base": "status must be a string",
            "any.only": "status '{#value}' is not allowed. Allowed values are 0 or 1",
        }),
});

//================================== Create carts Validator =============================================
export const cartValidator = Joi.object({
    userId: objectId
        .required()
        .messages({
            "any.required": "userId is required",
        }),

    items: Joi.array()
        .items(
            Joi.object({
                packageId: objectId
                    .required()
                    .messages({
                        "any.required": "packageId is required",
                    }),

                type: Joi.string()
                    .required()
                    .messages({
                        "string.base": "type must be a string",
                        "any.required": "type is required",
                    }),

                petId: objectId
                    .optional()
                    .messages({
                        "string.base": "petId must be a valid ObjectId",
                    }),
            })
        )
        .required()
        .messages({
            "array.base": "items must be an array",
            "any.required": "items are required",
        }),
});

//================================== Update carts Validator ==============================================
export const cartUpdateValidator = Joi.object({
    _id: Joi.string().trim().optional(),
    items: Joi.array()
        .items(
            Joi.object({
                packageId: objectId
                    .required()
                    .messages({
                        "any.required": "packageId is required",
                    }),

                type: Joi.string()
                    .required()
                    .messages({
                        "string.base": "type must be a string",
                        "any.required": "type is required",
                    }),

                petId: objectId
                    .optional()
                    .messages({
                        "string.base": "petId must be a valid ObjectId",
                    }),
            })
        )
        .optional()
        .messages({
            "array.base": "items must be an array",
        }),

});
