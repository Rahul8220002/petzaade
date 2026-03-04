import axios from "axios";

export const getAddressCoordinates = async (address) => {
    if (!address || typeof address !== "string") {
        throw new Error("Address is required for geocoding");
    }

    const apiKey = process.env.GOOGLE_MAPS_API;
    if (!apiKey) {
        throw new Error("Google Maps API key missing");
    }

    const url = "https://maps.googleapis.com/maps/api/geocode/json";

    try {
        const response = await axios.get(url, {
            params: {
                address,
                key: apiKey,
            },
            timeout: 5000,
        });

        const data = response.data;

        if (data.status !== "OK" || !data.results.length) {
            throw new Error(
                `Geocoding failed: ${data.status}`
            );
        }

        const { lat, lng } = data.results[0].geometry.location;

        return { lat, lng };
    } catch (error) {
        throw new Error("Unable to fetch address coordinates");
    }
};

export const getAddressCoordinate = async (address) => {
    try {

        const response = await axios.get(
            "https://nominatim.openstreetmap.org/search",
            {
                params: {
                    q: address,
                    format: "json",
                    limit: 1,
                    countrycodes: "in",       // IMPORTANT for India
                    addressdetails: 1,
                },
                headers: {
                    "User-Agent": "Petzaada/1.0 (contact@petzaada.com)",
                    "Accept-Language": "en",
                },
                timeout: 10000,
            }
        );



        if (!Array.isArray(response.data) || response.data.length === 0) {
            throw new Error(`Location not found for: ${address}`);
        }

        return {
            lat: Number(response.data[0].lat),
            lng: Number(response.data[0].lon),
        };
    } catch (error) {
        throw error;
    }
};
