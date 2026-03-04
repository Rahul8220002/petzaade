import { getLocationService, updateCurrentLocationService } from "../service/location.service.js";
import { errorResponse, successResponse } from "../util/responseHandler.js";

export const getLocationController = async (req, res) => {
  try {
    const { lat, long: lng } = req.body;
    if (!lat || !lng) return errorResponse(res, "lat & long required", 400);
    const data = await getLocationService({ lat, lng });
    return successResponse(res, data, "Location fetched");
  } catch (err) {
    return errorResponse(res, err.message, 500);
  }
};

export const updateCurrentLocationController = async (req, res) => {
  try {
    const { lat, long: lng } = req.body;
    if (!lat || !lng) return errorResponse(res, "lat & long required", 400);
    const location = await updateCurrentLocationService({
      userId: req.user.id,
      lat,
      lng
    });
    return successResponse(res, { location }, "Location updated");
  } catch (err) {
    return errorResponse(res, err.message, 500);
  }
};
