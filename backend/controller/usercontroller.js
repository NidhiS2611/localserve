const UserProfile = require("../model/usermodel"); // Path check kar lena sahi hai na?
const { getLatLng } = require("../utils/geocode");



const addAddress = async (req, res) => {
  try {
    // ✅ 1. userId lena (auth middleware se)
    const userId = req.user?.userId || req.user._id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized - userId missing"
      });
    }

    // ✅ 2. Body data
    const { fulladdress, area, city, pincode, label } = req.body;

    if (!city || !pincode) {
      return res.status(400).json({
        success: false,
        message: "City and Pincode are required"
      });
    }

    // ✅ 3. Geocode query (safe)
     const searchQuery = fulladdress
      ? fulladdress
      : `${area || ""} ${city} ${pincode}`;

    console.log("📍 Geocoding for:", searchQuery);

    let lat = null;
    let lng = null;

    // ✅ 4. Try lat/lng (fail ho to crash na ho)
    try {
      const coords = await getLatLng(searchQuery);
      lat = coords.lat;
      lng = coords.lng;
    } catch (err) {
      console.log("⚠️ Geocode failed, saving without lat/lng");
    }

    // ✅ 5. Address object
    const newAddress = {
      label: label || "Home",
      fullAddress: fulladdress || searchQuery,
      area: area || null,
      city,
      pincode,
      lat,
      lng
    };

    // ✅ 6. Upsert + push (best practice)
    const updatedProfile = await UserProfile.findOneAndUpdate(
      { userId },
      { $push: { addresses: newAddress } },
      { new: true, upsert: true }
    );

    // ✅ 7. Response
    res.status(201).json({
      success: true,
      message: "Address added successfully",
      data: newAddress
    });

  } catch (error) {
    console.error("❌ Route error:", error);

    // ✅ Mongoose Validation Error
    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: "Validation Error",
        errors: Object.values(error.errors).map(err => err.message)
      });
    }

    // ✅ Duplicate key error
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "Duplicate field value entered"
      });
    }

    // ✅ Generic error
    res.status(500).json({
      success: false,
      message: error.message || "Internal Server Error"
    });
  }
};



module.exports = { addAddress };