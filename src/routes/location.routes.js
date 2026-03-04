import express from "express";
import { getLocationController, updateCurrentLocationController } from "../controllers/location.controller.js";
import { authMiddleware } from "../middleware/auth.middleware.js";

const locationRouter = express.Router();
locationRouter.post("/location/fetch", getLocationController);
locationRouter.post("/location/update",  authMiddleware({ allow: ["user", "goomer"] }), updateCurrentLocationController);
export default locationRouter;

