import { Router } from "express";
import { getShoppingAdvice } from "../controllers/chatbotController.js";

const router = Router();

router.post("/", getShoppingAdvice);

export default router;
