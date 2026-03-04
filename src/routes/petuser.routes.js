import express from 'express';
import { createPetUserController, getPetUserController, removePetUser, updatePetUserController } from '../controllers/petuser.controller.js';
import { authMiddleware } from '../middleware/auth.middleware.js';
import { validateMiddleware } from '../middleware/validator.middleware.js';
import { petUserUpdateValidator, petUserValidator } from '../validator/joi.Validator.js';

const petuserRouter = express.Router();
petuserRouter.post('/pet/create', authMiddleware({ requireUser: true }), validateMiddleware(petUserValidator), createPetUserController);
petuserRouter.post('/pet/get', authMiddleware({ requireUser: true }), getPetUserController);
petuserRouter.post('/pet/update', authMiddleware({ requireUser: true }), validateMiddleware(petUserUpdateValidator), updatePetUserController);
petuserRouter.post('/pet/remove', authMiddleware({ requireUser: true }), removePetUser);
export default petuserRouter;