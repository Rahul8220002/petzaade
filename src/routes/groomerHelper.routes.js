import express from "express"
import { authMiddleware } from "../middleware/auth.middleware.js";
import { createGroomerHelper, deleteGroomerHelper, getGroomerHelpers, updateGroomerHelper } from "../controllers/groomerHelper.controller.js";

const hlepRouter = express.Router();

hlepRouter.post("/helper/create", authMiddleware({ requireUser: true }), createGroomerHelper);
hlepRouter.post("/helper/get", authMiddleware(), getGroomerHelpers);
hlepRouter.post("/helper/remove", authMiddleware({ requireUser: true }), deleteGroomerHelper);
hlepRouter.post("/helper/update", authMiddleware({ requireUser: true }), updateGroomerHelper);

export default hlepRouter;