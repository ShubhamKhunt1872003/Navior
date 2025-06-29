import Place from "../models/place.js";
import Favorite from "../models/favorite.js";
import User from "../models/user.js";

// Mood to category mapping using only your 7 categories
const moodCategoryMap = {
  curious: ['museum', 'gallery', 'artwork', 'clock'],
  adventurous: ['theatre', 'gallery'],
  reflective: ['bench', 'clock', 'museum'],
  social: ['restaurant', 'theatre'],
  artistic: ['artwork', 'gallery'],
  relaxed: ['bench', 'restaurant'],
  energetic: ['theatre', 'restaurant'],
  spiritual: ['artwork', 'museum']
};

//GET PLACES BY MOOD
export const getPlacesByMood = async (req, res) => {
  try {
    const { mood } = req.query;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    // Validate mood
    if (!mood || !moodCategoryMap[mood]) {
      return res.status(400).json({
        status: false,
        code: 400,
        message: "Invalid or missing mood",
      });
    }

    const categories = moodCategoryMap[mood];
    
    // Update user's current mood
    await User.findByIdAndUpdate(req.user._id, { mood });

    // If mood has no mapped categories (you said one mood might have no match)
    if (!categories.length) {
      return res.json({
        status: true,
        code: 200,
        message: "No places available for this mood",
        total: 0,
        page,
        limit,
        totalPages: 0,
        data: [],
      });
    }

    const query = { type: { $in: categories } };

    const total = await Place.countDocuments(query);
    const places = await Place.find(query)
      .skip((page - 1) * limit)
      .limit(limit);

    const placesWithFavorites = await Promise.all(
      places.map(async (place) => {
        const isFavorite = await Favorite.exists({
          user: req.user._id,
          place: place._id,
        });
        return { ...place.toObject(), isFavorite: !!isFavorite };
      })
    );

    res.json({
      status: true,
      code: 200,
      message: `Successfully fetched places for mood ${mood}`,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      data: placesWithFavorites,
    });
  } catch (error) {
    console.error("Error fetching places by mood:", error);
    res.status(500).json({ status: false, code: 500, message: "Server error" });
  }
};