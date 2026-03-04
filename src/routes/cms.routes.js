import express from 'express';
import {
    addCardController,
    contactUscontroller,
    deleteCmsCardController,
    deleteCmsPageController,
    deleteCmsSectionController,
    getAllCmsController,
    saveCmsController,
    updateCmsCard
} from '../controllers/cms.controller.js';

const cmsRouter = express.Router();

cmsRouter.post("/cms/create", saveCmsController);
cmsRouter.post("/cms/get", getAllCmsController);
cmsRouter.post("/cms/pageName/delete", deleteCmsSectionController);
cmsRouter.post("/cms/add/card", addCardController);
cmsRouter.post("/cms/remove/card", deleteCmsCardController);
cmsRouter.post("/cms/update/card", updateCmsCard);
cmsRouter.post("/cms/remove/page", deleteCmsPageController);
cmsRouter.post("/contact-Us", contactUscontroller);

export default cmsRouter;