import express from "express";
import { createBreed, deleteBreed, getBreeds, updateBreed } from "../controllers/breed.controller.js";

const breedRouter = express()

breedRouter.post("/breed/create", createBreed);
breedRouter.post("/breed/get", getBreeds);
breedRouter.post("/breed/update", updateBreed);

breedRouter.post("/breed/remove", deleteBreed);

export default breedRouter;
