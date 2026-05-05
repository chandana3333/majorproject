import mongoose from "mongoose";

const preferenceSchema = new mongoose.Schema(
  {
    categories: [{ type: String }],
    brands: [{ type: String }],
    dealTypes: [{ type: String }]
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, select: false },
    avatar: String,
    phone: String,
    city: String,
    budget: { type: Number, default: 50000 },
    authProvider: { type: String, enum: ["local", "google"], default: "local" },
    emailVerified: { type: Boolean, default: false },
    preferences: {
      type: preferenceSchema,
      default: () => ({
        categories: ["Smartphones", "Beauty", "Fashion"],
        brands: ["Apple", "Samsung", "Nykaa"],
        dealTypes: ["Best Price", "Fast Delivery", "Top Rated"]
      })
    },
    lastLoginAt: Date
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);
