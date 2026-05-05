import Wishlist from "../models/Wishlist.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const getAlerts = asyncHandler(async (req, res) => {
  const wishlist = await Wishlist.findOne({ user: req.user._id });
  const alerts = (wishlist?.items || []).filter((item) => item.notifyOnDrop);

  res.json({
    success: true,
    alerts
  });
});
