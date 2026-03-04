import { createCityService, deleteCityService, getCityListService, updateCityService } from "../service/city.service.js";
import { errorResponse, successResponse } from "../util/responseHandler.js";
import { getCityByIdService } from "../service/city.service.js";
import { formatText } from "../util/globalfunction.js";

export const createCityController = async (req, res) => {
  try {
    const { pincode, status, cityName } = req.body
    const text = formatText(cityName)
    const data = await createCityService({
      cityName: text,
      pincode, status
    });
    return successResponse(res, data.city, "City created successfully", 201);
  } catch (err) {
    return errorResponse(res, err.message, 400);
  }
};

export const updateCityController = async (req, res) => {
  const { _id: id, cityName, pincode, status } = req.body;
  const text = formatText(cityName)
  try {
    const response = await updateCityService({
      id,
      cityName: text,
      pincode,
      status,
    });
    return successResponse(res, response, "City updated successfully", 200);
  } catch (err) {
    return errorResponse(res, err.message, 400);
  }
};

export const deleteCityController = async (req, res) => {
  const { _id: id, } = req.body;
  try {
    const response = await deleteCityService({
      id,
    });
    return successResponse(res, response, "City deleted successfully", 200);
  } catch (err) {
    return errorResponse(res, err.message, 400);
  }
};

export const getCityByIdController = async (req, res) => {
  try {
    const response = await getCityByIdService({
      cityId: req.body.id,
    });
    return successResponse(res, response, "City fetched successfully", 200);
  } catch (err) {
    return errorResponse(res, err.message, 400);
  }
};

export const getCityListController = async (req, res) => {
  try {
    const response = await getCityListService({
      search: req.body?.search,
      status: req.body?.status,
      page: req.body?.page,
      limit: req.body?.limit,
    });
    return successResponse(res, response, "Cities fetched successfully", 200);
  } catch (err) {
    return errorResponse(res, err.message, 400);
  }
};
