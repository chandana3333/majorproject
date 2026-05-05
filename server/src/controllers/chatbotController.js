import { asyncHandler } from "../utils/asyncHandler.js";

export const getShoppingAdvice = asyncHandler(async (req, res) => {
  const { message } = req.body;
  const normalized = (message || "").toLowerCase();

  let reply =
    "Try comparing the lowest price, seller rating, delivery speed, and return policy before you buy.";

  if (normalized.includes("budget")) {
    reply = "Set a hard budget, then look for alternatives priced 10-15% lower with better ratings.";
  } else if (normalized.includes("phone")) {
    reply = "For phones, prioritize processor, battery health, camera consistency, and long-term software support.";
  } else if (normalized.includes("deal")) {
    reply = "Watch for price drops on marketplaces near weekend sales and keep alerts enabled on wishlist items.";
  }

  res.json({
    success: true,
    reply
  });
});
