import mongoose from "mongoose";

const wishlistItemSchema = new mongoose.Schema(
  {
    name: String,
    slug: String,
    image: String,
    price: Number,
    store: String,
    link: String,
    notifyOnDrop: { type: Boolean, default: false }
  },
  { _id: false }
);

const wishlistSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    items: [wishlistItemSchema]
  },
  { timestamps: true }
);

export default mongoose.model("Wishlist", wishlistSchema);
