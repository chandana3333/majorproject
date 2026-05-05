import { Router } from "express";
import {
  addToWishlist,
  getWishlist,
  removeFromWishlist,
  togglePriceAlert
} from "../controllers/wishlistController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = Router();

router.use(protect);
router.get("/", getWishlist);
router.post("/", addToWishlist);
router.delete("/:slug", removeFromWishlist);
router.patch("/:slug/toggle-alert", togglePriceAlert);

export default router;
