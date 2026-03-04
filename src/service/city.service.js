import City from "../models/city.Management.js";

export const createCityService = async ({ cityName, pincode, status }) => {

  if (!cityName) throw new Error("cityName & userId required");
  const exists = await City.findOne({ cityName: cityName.trim() });
  if (exists) throw new Error("City already exists");
  const city = await City.create({ cityName: cityName.trim(), pincode, status });
  return { success: true, city };
};

export const updateCityService = async ({ id, cityName, status, pincode }) => {
  if (!id) throw new Error("City ID required");

  const city = await City.findById(id);
  if (!city) throw new Error("City not found");
  if (cityName) {
    const trimmedName = cityName.trim();
    const existingCity = await City.findOne({
      cityName: trimmedName,
      _id: { $ne: id },
    });
    if (existingCity) throw new Error("City already exists");
    city.cityName = trimmedName;
  }
  if (status !== undefined) {
    city.status = status;
  }
  if (pincode) {
    city.pincode = pincode
  }
  city.updatedAt = Date.now();
  await city.save();
  return { success: true, city };
};


export const deleteCityService = async ({ id }) => {
  if (!id) throw new Error("cityId  required");
  const city = await City.findOne({ _id: id });
  if (!city) throw new Error("City not found");
  await city.deleteOne();
  return { success: true };
};

export const getCityByIdService = async ({ cityId }) => {
  if (!cityId) throw new Error("cityId & userId required");
  const city = await City.findOne({ _id: cityId });
  if (!city) throw new Error("City not found");

  return { success: true, city };
};

export const getCityListService = async ({
  search = "",
  status,
  page = 1,
  limit = 10,
}) => {
  const query = {};
  if (search) query.cityName = { $regex: search, $options: "i" };
  if (status !== undefined) query.status = status;

  const skip = (page - 1) * limit;
  const [cities, total] = await Promise.all([
    City.find(query).skip(skip).limit(limit).sort({ createdAt: -1 }),
    City.countDocuments(query),
  ]);
  return {
    success: true,
    data: cities,
    pagination: {
      total,
      page: Number(page),
      limit: Number(limit),
      pages: Math.ceil(total / limit),
    },
  };
};
