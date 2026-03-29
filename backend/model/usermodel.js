const mongoose = require("mongoose");

const addressSchema = new mongoose.Schema({
  label: { type: String, default: "Home" },

  fullAddress: { type: String, required: true },

  area: String,
  city: String,
  state: String,

  pincode: String,

  // 🔥 MOST IMPORTANT (map + nearby search)
  lat: { type: Number, required: true },
  lng: { type: Number, required: true },

}, { _id: true });

const userProfileSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },

  // 📍 Multiple addresses
  addresses: [addressSchema],

  // ⭐ Default address (booking ke time use hoga)
  defaultAddressId: mongoose.Schema.Types.ObjectId,

}, { timestamps: true });
 const UserProfile = mongoose.model("UserProfile", userProfileSchema);
 module.exports = UserProfile;