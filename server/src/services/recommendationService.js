import SearchHistory from "../models/SearchHistory.js";
import { getCatalogProducts } from "./productService.js";

const allProducts = async () => getCatalogProducts();

export const buildRecommendations = async (product) => {
  const products = await allProducts();

  return products
    .filter((item) => item.slug !== product.slug && item.category === product.category)
    .sort((a, b) => {
      const priceDeltaA = Math.abs((a.basePrice || a.lowestPriceDeal?.price || a.comparisons?.[0]?.price || 0) - product.basePrice);
      const priceDeltaB = Math.abs((b.basePrice || b.lowestPriceDeal?.price || b.comparisons?.[0]?.price || 0) - product.basePrice);
      return priceDeltaA - priceDeltaB;
    })
    .slice(0, 4)
    .map((item) => ({
      ...item,
      reason: item.rating > product.rating ? "Better rated option" : "Cheaper alternative"
    }));
};

export const buildRecommendationsFromHistory = async (user) => {
  const [products, searches] = await Promise.all([
    allProducts(),
    SearchHistory.find({ user: user._id }).sort({ createdAt: -1 }).limit(10).lean()
  ]);

  const recentTerms = searches.map((item) => item.query.toLowerCase());
  const brands = user.preferences?.brands || [];
  const categories = user.preferences?.categories || [];

  return products
    .filter((item) => {
      const text = `${item.name} ${item.brand} ${item.category}`.toLowerCase();
      const withinBudget = (item.basePrice || item.lowestPriceDeal?.price || item.comparisons?.[0]?.price || 0) <= user.budget * 1.1;
      return (
        withinBudget &&
        (recentTerms.some((term) => text.includes(term)) ||
          brands.includes(item.brand) ||
          categories.includes(item.category))
      );
    })
    .slice(0, 6)
    .map((item) => ({
      ...item,
      reason:
        (item.basePrice || item.lowestPriceDeal?.price || item.comparisons?.[0]?.price || 0) <= user.budget
          ? "Fits your budget"
          : "Popular in your preferred category"
    }));
};
