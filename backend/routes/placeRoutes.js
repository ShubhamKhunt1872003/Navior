import express from "express";
import { getPlaces, findNearDestinationWithRoute } from "../controllers/placeController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/",protect, getPlaces)
router.get('/distance', protect, findNearDestinationWithRoute);

export default router;
