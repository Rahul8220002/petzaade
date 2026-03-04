import Auth from "../models/auth.model.js";
import City from "../models/city.Management.js";
import { fetchLocationFromLatLng } from "../util/location.util.js";

export const getLocationService = async ({ lat, lng }) => {
  const { address } = await fetchLocationFromLatLng(lat, lng);
  const cityName = address.city || address.district || null;
  let cityRow = null;
  if (cityName) {
    cityRow = await City.findOne({
      cityName: { $regex: cityName, $options: "i" },
      status: "1"
    });
  }
  return {
    address,
    city_id: cityRow?._id || null,
    service_available: Boolean(cityRow)
  };
};


export const updateCurrentLocationService = async ({ userId, lat, lng }) => {
  const { address } = await fetchLocationFromLatLng(lat, lng);
  const user = await Auth.findByIdAndUpdate(
    userId,
    {
      location: {
        type: "Point",
        coordinates: [lng, lat],
        ...address,
        source: "current",
        updatedAt: Date.now()
      }
    },
    { new: true }
  );
  if (!user) throw new Error("User not found");
  return user.location;
};
