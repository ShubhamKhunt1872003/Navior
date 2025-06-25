import express from "express";
import { register, login, getUserProfile, updateUserProfile } from "../controllers/userController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.get("/profile",protect, getUserProfile)
      .put("/profile", protect, updateUserProfile);

export default router;
