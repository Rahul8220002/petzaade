import express from "express";
import { createCityController, deleteCityController, getCityByIdController, getCityListController, updateCityController } from "../controllers/city.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";
import { cityUpdateValidator, cityValidator } from "../validator/joi.Validator.js";
import { validateMiddleware } from "../middleware/validator.middleware.js";

const cityRouter = express.Router();
cityRouter.post("/city/create", authMiddleware({ requireAdmin: true }), validateMiddleware(cityValidator), createCityController);
cityRouter.post("/city/updateById", authMiddleware({ requireAdmin: true }), validateMiddleware(cityUpdateValidator), updateCityController);
cityRouter.post("/city/delete", authMiddleware({ requireAdmin: true }), deleteCityController);
cityRouter.post("/city/listById", authMiddleware({ requireAdmin: true }), getCityByIdController);
cityRouter.post("/city/list", authMiddleware({ requireAdmin: true }), getCityListController);

export default cityRouter;