import Wishlist from "../models/Wishlist.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js";

export const getWishlist = asyncHandler(async (req, res) => {
  const wishlist = await Wishlist.findOne({ user: req.user._id });
  res.json({ success: true, wishlist });
});

export const addToWishlist = asyncHandler(async (req, res) => {
  const { product } = req.body;
  const wishlist = await Wishlist.findOne({ user: req.user._id });

  const exists = wishlist.items.some((item) => item.slug === product.slug);
  if (exists) {
    throw new ApiError(409, "Product already exists in wishlist");
  }

  wishlist.items.unshift(product);
  await wishlist.save();
  res.status(201).json({ success: true, wishlist });
});

export const removeFromWishlist = asyncHandler(async (req, res) => {
  const wishlist = await Wishlist.findOne({ user: req.user._id });
  wishlist.items = wishlist.items.filter((item) => item.slug !== req.params.slug);
  await wishlist.save();
  res.json({ success: true, wishlist });
});

export const togglePriceAlert = asyncHandler(async (req, res) => {
  const wishlist = await Wishlist.findOne({ user: req.user._id });
  wishlist.items = wishlist.items.map((item) =>
    item.slug === req.params.slug
      ? { ...item.toObject(), notifyOnDrop: !item.notifyOnDrop }
      : item
  );

  await wishlist.save();
  res.json({ success: true, wishlist });
});
