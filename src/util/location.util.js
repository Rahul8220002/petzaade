import axios from "axios";

// export async function fetchLocationFromLatLng(lat, lng) {
//   const apiKey = process.env.GOOGLE_MAPS_API_KEY;
//   if (!apiKey) throw new Error("Google API key missing");

//   const res = await axios.get(
//     "https://maps.googleapis.com/maps/api/geocode/json",
//     { params: { latlng: `${lat},${lng}`, key: apiKey } }
//   );
//   const data = res.data;
//   if (data.status !== "OK" || !data.results.length) {
//     throw new Error("Location not found");
//   }
//   const result = data.results[0];
//   const { lat: latitude, lng: longitude } = result.geometry.location;
//   const components = result.address_components;
//   const address = {
//     area: null,
//     city: null,
//     district: null,
//     state: null,
//     country: null,
//     pincode: null
//   };

//   for (const c of components) {
//     if (c.types.includes("street_number")) address.house = c.long_name;
//     if (c.types.includes("route")) address.area = c.long_name;
//     if (
//       c.types.includes("sublocality") ||
//       c.types.includes("sublocality_level_1")
//     )
//       address.area = c.long_name;
//     if (c.types.includes("locality")) address.city = c.long_name;
//     if (c.types.includes("administrative_area_level_2"))
//       address.district = c.long_name;
//     if (c.types.includes("administrative_area_level_1"))
//       address.state = c.long_name;
//     if (c.types.includes("country")) address.country = c.long_name;
//     if (c.types.includes("postal_code")) address.pincode = c.long_name;
//   }

//   // for (const c of components) {
//   //   if (c.types.includes("street_number")) a.house = c.long_name;
//   //   if (c.types.includes("route")) a.area = c.long_name;
//   //   if (c.types.includes("sublocality") || c.types.includes("sublocality_level_1")) a.area = c.long_name;
//   //   if (c.types.includes("locality")) a.city = c.long_name;
//   //   if (c.types.includes("administrative_area_level_2")) a.district = c.long_name;
//   //   if (c.types.includes("administrative_area_level_1")) a.state = c.long_name;
//   //   if (c.types.includes("country")) a.country = c.long_name;
//   //   if (c.types.includes("postal_code")) a.pincode = c.long_name;
//   // }
//   return {
//     latitude,
//     longitude,
//     address,
//     formatted: result.formatted_address,
//     placeId: result.place_id,
//   };
//   // return { address: a, formatted: result.formatted_address };
// }


export async function fetchLocationFromLatLng(lat, lng) {
  const latitude = Number(lat);
  const longitude = Number(lng);

  const res = await axios.get(
    "https://nominatim.openstreetmap.org/reverse",
    {
      params: {
        lat: latitude,
        lon: longitude,
        format: "json",
        addressdetails: 1
      },
      headers: {
        "User-Agent": "petzaad-app"
      }
    }
  );

  const data = res.data;

  if (!data || !data.address) {
    return {
      latitude,
      longitude,
      address: null,
      formatted: null,
      placeId: null
    };
  }

  const a = data.address;

  const address = {
    area:
      a.suburb ||
      a.neighbourhood ||
      a.village ||
      a.hamlet ||
      null,

    city:
      a.city ||
      a.town ||
      a.municipality ||
      null,

    district:
      a.county ||
      a.state_district ||
      null,

    state: a.state || null,
    country: a.country || null,
    pincode: a.postcode || null
  };

  return {
    latitude,
    longitude,
    address,
    formatted: data.display_name,
    placeId: data.place_id
  };
}