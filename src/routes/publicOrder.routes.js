import express from "express";
import publicFunctionConfig from "../config/publicfunction.js";

const publicRouter = express.Router();

publicRouter.post("/public/orders", publicFunctionConfig);

export default publicRouter;