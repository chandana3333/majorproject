import Product from "../models/Product.js";
import SearchHistory from "../models/SearchHistory.js";
import Wishlist from "../models/Wishlist.js";
import { buildRecommendationsFromHistory } from "../services/recommendationService.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const getDashboard = asyncHandler(async (req, res) => {
  const [recentSearches, wishlist, recentlyViewed, topDeals, recommendations] = await Promise.all([
    SearchHistory.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(6),
    Wishlist.findOne({ user: req.user._id }),
    Product.find().sort({ updatedAt: -1 }).limit(6),
    Product.find().sort({ discountPercentage: -1, rating: -1 }).limit(6),
    buildRecommendationsFromHistory(req.user)
  ]);

  res.json({
    success: true,
    stats: {
      recentSearches: recentSearches.length,
      wishlistItems: wishlist?.items.length || 0,
      monitoredDeals: wishlist?.items.filter((item) => item.notifyOnDrop).length || 0
    },
    recentSearches,
    recentlyViewed,
    topDeals,
    recommendations
  });
});
