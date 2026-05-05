import PriceHistory from "../models/PriceHistory.js";
import SearchHistory from "../models/SearchHistory.js";
import { fetchComparedProducts, getCatalogProducts, getProductBySlug } from "../services/productService.js";
import { buildRecommendations } from "../services/recommendationService.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const searchProducts = asyncHandler(async (req, res) => {
  const query = req.query.q?.trim();
  const category = req.query.category;

  if (!query) {
    return res.status(400).json({ success: false, message: "Search query is required" });
  }

  const results = await fetchComparedProducts({ query, category });

  if (req.user) {
    await SearchHistory.create({
      user: req.user._id,
      query,
      category: category || "general",
      resultsCount: results.length
    });
  }

  const productsWithPrediction = await Promise.all(
    results.map(async (product) => {
      const history = await PriceHistory.find({ productSlug: product.slug }).sort({ checkedAt: -1 }).limit(30);
      return { ...product, pricePrediction: buildPricePrediction(history) };
    })
  );

  res.json({
    success: true,
    query,
    count: productsWithPrediction.length,
    products: productsWithPrediction
  });
});

export const getProductDetails = asyncHandler(async (req, res) => {
  const { slug } = req.params;
  const product = await getProductBySlug(slug);

  if (!product) {
    return res.status(404).json({ success: false, message: "Product not found" });
  }

  const recommendations = await buildRecommendations(product, req.user);

  res.json({
    success: true,
    product,
    recommendations
  });
});

export const getTrendingProducts = asyncHandler(async (req, res) => {
  const products = (await getCatalogProducts()).sort((a, b) => (b.rating || 0) - (a.rating || 0)).slice(0, 8);
  res.json({ success: true, products });
});

export const getScannerResults = asyncHandler(async (req, res) => {
  const { barcode, imageLabel } = req.body;
  const keyword = barcode || imageLabel;
  const results = await fetchComparedProducts({ query: keyword || "popular gadget" });

  res.json({
    success: true,
    keyword,
    products: results
  });
});

export const getPriceHistory = asyncHandler(async (req, res) => {
  const history = await PriceHistory.find({ productSlug: req.params.slug }).sort({ checkedAt: -1 }).limit(30);
  res.json({ success: true, history, prediction: buildPricePrediction(history) });
});

const buildPricePrediction = (history) => {
  const points = [...history].reverse().map((item, index) => ({ x: index, y: item.price }));

  if (points.length < 2) {
    return {
      direction: "stable",
      message: "Not enough history for a confident prediction.",
      predictedPrice: points.at(-1)?.y || null,
      confidence: 0
    };
  }

  const n = points.length;
  const sumX = points.reduce((sum, point) => sum + point.x, 0);
  const sumY = points.reduce((sum, point) => sum + point.y, 0);
  const sumXY = points.reduce((sum, point) => sum + point.x * point.y, 0);
  const sumX2 = points.reduce((sum, point) => sum + point.x ** 2, 0);
  const denominator = n * sumX2 - sumX ** 2;
  const slope = denominator ? (n * sumXY - sumX * sumY) / denominator : 0;
  const intercept = (sumY - slope * sumX) / n;
  const currentPrice = points.at(-1).y;
  const predictedPrice = Math.max(0, intercept + slope * n);
  const delta = predictedPrice - currentPrice;
  const threshold = Math.max(currentPrice * 0.01, 1);

  if (delta > threshold) {
    return {
      direction: "increase",
      message: "Price may increase soon.",
      predictedPrice: Math.round(predictedPrice),
      confidence: Math.min(0.95, Math.max(0.2, Math.abs(delta) / Math.max(currentPrice, 1)))
    };
  }

  if (delta < -threshold) {
    return {
      direction: "decrease",
      message: "Price may decrease soon.",
      predictedPrice: Math.round(predictedPrice),
      confidence: Math.min(0.95, Math.max(0.2, Math.abs(delta) / Math.max(currentPrice, 1)))
    };
  }

  return {
    direction: "stable",
    message: "Price looks mostly stable.",
    predictedPrice: Math.round(predictedPrice),
    confidence: 0.2
  };
};
