import Place from "../models/Place.js";
import Favorite from "../models/Favorite.js";

// @desc Get all places with pagination, search and category filter
// @route GET /api/places
// @access Public
export const getPlaces = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const search = req.query.search || "";
    const category = req.query.category || "";
    const favoritesOnly = req.query.favorites === 'true'; // New parameter to filter favorites

    const query = {};

    if (search) {
      query.name = { $regex: search, $options: "i" };
    }

    if (category) {
      query.type = category;
    }

    // If favoritesOnly is true, we need to get the favorite places first
    let favoritePlaceIds = [];
    if (favoritesOnly) {
      const favorites = await Favorite.find({ user: req.user._id });
      favoritePlaceIds = favorites.map(fav => fav.place);
      query._id = { $in: favoritePlaceIds };
    }

    const total = await Place.countDocuments(query);
    const places = await Place.find(query)
      .skip((page - 1) * limit)
      .limit(limit);

    const placesWithFavorites = await Promise.all(
      places.map(async (place) => {
        // If we're filtering by favorites, we already know these are favorites
        const isFavorite = favoritesOnly ? true : await Favorite.exists({
          user: req.user._id,
          place: place._id,
        });
        return { ...place.toObject(), isFavorite: !!isFavorite };
      })
    );

    res.json({
      status: true,
      code: 200,
      message: "Successfully fetched places",
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      data: placesWithFavorites,
    });
  } catch (error) {
    console.error("Error fetching places:", error);
    res.status(500).json({ status: false, code: 500, message: "Server error" });
  }
};

