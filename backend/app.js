import './config/env.js';

import express from "express";
import mongoose from "mongoose";
import cors from "cors";


// Import user routes
import userRoutes from './routes/userRoutes.js';
import placeRoutes from './routes/placeRoutes.js';
import favoriteRoutes from './routes/favoriteRoutes.js';
import moodRoutes from './routes/moodRoutes.js';

const app = express();

// Middleware
app.use(cors());
app.use(express.json()); // for parsing application/json

// Connect to MongoDB
const mongoURI = "mongodb://localhost:27017/navior"; // update if needed
mongoose.connect(mongoURI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log("MongoDB connected"))
.catch((err) => console.error("MongoDB connection error:", err));

// Error handling middleware (optional)
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: "Something went wrong!" });
});

// Routes
app.use("/api/users", userRoutes);
app.use("/api/places", placeRoutes);
app.use("/api/favorites", favoriteRoutes);
app.use("/api/mood", moodRoutes);

// Start the server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
