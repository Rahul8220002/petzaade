import express from 'express';
import { authMiddleware } from '../middleware/auth.middleware.js';
import { createPackageController, getPackageController, removePackage, removeServiceFromPackageController, updatePackageController } from '../controllers/package.Controller.js';
import { validateMiddleware } from '../middleware/validator.middleware.js';
import { packageUpdateValidator, packageValidator } from '../validator/joi.Validator.js';

const PackageRouter = express.Router();
PackageRouter.post('/package/create', validateMiddleware(packageValidator), authMiddleware({ requireAdmin: true }), createPackageController);
PackageRouter.post('/package/get', getPackageController);
PackageRouter.post('/package/update', validateMiddleware(packageUpdateValidator), authMiddleware({ requireAdmin: true }), updatePackageController);
PackageRouter.post('/package/remove', authMiddleware({ requireAdmin: true }), removePackage);
PackageRouter.post('/package/service-remove', authMiddleware({ requireAdmin: true }), removeServiceFromPackageController);
export default PackageRouter;
