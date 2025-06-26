import express from "express";
import { getPlaces } from "../controllers/placeController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/",protect, getPlaces)

export default router;
