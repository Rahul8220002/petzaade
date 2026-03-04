import { CMS } from "../models/cms.model.js";
import { HeaderImage } from "../models/header.model.js";
import { parseForm, uploadFilesToS3 } from "../service/upload.service.js";
import { errorResponse, successResponse } from "../util/responseHandler.js";

export const uploadController = async (req, res, next) => {
  try {
    const { files } = await parseForm(req);
    const fileArray = Array.isArray(files.file)
      ? files.file
      : files.file
        ? [files.file]
        : [];

    if (fileArray.length === 0) {
      return errorResponse(res, "No files uploaded", 400);
    }
    const uploadResults = await uploadFilesToS3(fileArray);
    const successful = uploadResults.filter((f) => f.success);
    const failed = uploadResults.filter((f) => !f.success);
    return successResponse(
      res,
      {
        total: uploadResults.length,
        uploaded: successful.length,
        failed: failed.length,
        files: uploadResults,
      },
      "Upload process completed"
    );
  } catch (error) {
    next(error);
  }
};

export const headerImage = async (req, res) => {
  try {
    const { image, pageName } = req.body;
    if (pageName === "headerImage") {

      if (!image) {
        return res.status(400).json({
          message: "image is required",
          success: false
        });
      }

      let header = await CMS.findOne({ pageName: "headerImage" });

      if (header) {
        header.image = image;
        await header.save();
      } else {
        header = await CMS.create({ pageName: "headerImage", image });
      }

      return res.status(200).json({
        message: "Image saved successfully",
        success: true,
        data: header
      });
    } else {
      return res.status(400).json({
        message: "Invalid pageName",
        success: false
      });
    }

  } catch (error) {
    return res.status(500).json({
      message: "Failed to save image",
      success: false
    });
  }
};

export const getHeaderImage = async (req, res) => {
  try {
    const header = await CMS.findOne({ pageName: "headerImage" }).select("image pageName");
    if (!header) {
      return res.status(404).json({
        message: "Header image not found",
        success: false
      });
    }
    return res.status(200).json({
      message: "Header image fetched successfully",
      success: true,
      data: header
    });
  }
  catch (error) {
    return res.status(500).json({
      message: "Failed to fetch header image",
      success: false
    });
  }
};

