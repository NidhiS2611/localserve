const mongoose = require("mongoose");

const AuthUserSchema = new mongoose.Schema(
  {
    // Common fields
    name: { type: String, required: true, trim: true },
    phone: { type: Number, unique: true, sparse: true }, // OTP ke liye
    email: { type: String, unique: true, sparse: true }, // normal + google
    passwordHash: { type: String }, // sirf normal signup me

    // OAuth
  

    // Role decide karega: user ya vendor
    role: {
      type: String,
      enum: ["user", "vendor", "admin"]
      ,
      default: "user",
      required: true,
    },

    // Verification flags
  
    

    // Status
    isActive: { type: Boolean, default: true },
    isBlocked: { type: Boolean, default: false },

    lastLoginAt: { type: Date },

    // Future ready
   
  },
  { timestamps: true }
);

const Authmodel = mongoose.model("AuthUser", AuthUserSchema);

module.exports = Authmodel;