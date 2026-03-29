const axios = require("axios");

const getLatLng = async (fullAddress) => {
  try {
    if (!fullAddress || fullAddress.trim() === "") {
      throw new Error("Address is required");
    }

    let searchQuery = fullAddress.trim().replace(/\s+/g, " ");

    if (!searchQuery.toLowerCase().includes("india")) {
      searchQuery = `${searchQuery}, India`;
    }

    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(searchQuery)}&format=json&limit=1`;

    console.log("🌍 Geocoding:", searchQuery);

    const res = await axios.get(url, {
      headers: {
        "User-Agent": "LocalServeApp/1.0"
      },
      timeout: 10000
    });

    if (!res.data || res.data.length === 0) {
      throw new Error(`No location found for: ${searchQuery}`);
    }

    const location = res.data[0];

    if (!location.lat || !location.lon) {
      throw new Error("Invalid location data");
    }

    return {
      lat: parseFloat(location.lat),
      lng: parseFloat(location.lon),
      displayName: location.display_name || searchQuery
    };

  } catch (error) {
    console.error("❌ Geocode Error:", error.message);
    throw new Error(error.message);
  }
};

module.exports = { getLatLng };