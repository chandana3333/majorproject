import { Router } from "express";
import {
  getPriceHistory,
  getProductDetails,
  getScannerResults,
  getTrendingProducts,
  searchProducts
} from "../controllers/productController.js";
import { optionalAuth, protect } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/search", optionalAuth, searchProducts);
router.get("/trending", getTrendingProducts);
router.get("/:slug", optionalAuth, getProductDetails);
router.get("/:slug/price-history", getPriceHistory);
router.post("/scan", protect, getScannerResults);

export default router;
