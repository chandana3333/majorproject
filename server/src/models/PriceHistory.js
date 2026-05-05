import mongoose from "mongoose";

const priceHistorySchema = new mongoose.Schema(
  {
    productSlug: { type: String, required: true },
    store: { type: String, required: true },
    price: { type: Number, required: true },
    discount: String,
    checkedAt: { type: Date, default: Date.now }
  },
  { timestamps: true }
);

export default mongoose.model("PriceHistory", priceHistorySchema);
