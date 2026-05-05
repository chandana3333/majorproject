import mongoose from "mongoose";

const comparisonSchema = new mongoose.Schema(
  {
    store: { type: String, required: true },
    price: { type: Number, required: true },
    discount: String,
    rating: Number,
    image: String,
    link: String,
    inStock: { type: Boolean, default: true }
  },
  { _id: false }
);

const productSchema = new mongoose.Schema(
  {
    externalId: String,
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true },
    brand: String,
    category: { type: String, default: "General" },
    description: String,
    image: String,
    rating: { type: Number, default: 4.2 },
    reviews: { type: Number, default: 0 },
    stock: { type: String, default: "In Stock" },
    basePrice: { type: Number, required: true },
    discountPercentage: { type: Number, default: 0 },
    tags: [{ type: String }],
    features: [{ type: String }],
    comparisons: [comparisonSchema]
  },
  { timestamps: true }
);

export default mongoose.model("Product", productSchema);
