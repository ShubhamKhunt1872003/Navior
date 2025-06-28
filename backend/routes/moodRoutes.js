import express from "express";
import { getPlacesByMood } from "../controllers/moodController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/",protect, getPlacesByMood)

export default router;
