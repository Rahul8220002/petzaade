import express from "express"
import { getHeaderImage, headerImage, uploadController } from "../controllers/upload.controller.js";

const uploadRouter = express.Router();

uploadRouter.post("/upload/file", uploadController);
uploadRouter.post("/header/image", headerImage);
uploadRouter.post("/header/get", getHeaderImage);

export default uploadRouter;
