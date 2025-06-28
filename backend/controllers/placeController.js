import Place from "../models/place.js";

import Favorite from "../models/favorite.js";
import { getDistance } from 'geolib';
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

const calculateTravelTime = (distance, mode = 'driving') => {
  const speeds = {
    driving: 50,
    walking: 5, 
    bicycling: 15,
    transit: 30
  };
  
  const speed = speeds[mode] || speeds.driving;
  const timeHours = distance / 1000 / speed;
  return Math.ceil(timeHours * 60);
};

export async function findNearDestinationWithRoute(req, res) {
  try {
    const { 
      startingLat, 
      startingLng, 
      destinationLat, 
      destinationLng
    } = req.query;
    
    // Validate required coordinates
    if (!startingLat || !startingLng || !destinationLat || !destinationLng) {
      return res.status(400).json({
        status: false,
        code: 400,
        message: "Both starting and destination coordinates are required"
      });
    }

    // Parse coordinates
    const startCoords = {
      latitude: parseFloat(startingLat),
      longitude: parseFloat(startingLng)
    };

    const destCoords = {
      latitude: parseFloat(destinationLat),
      longitude: parseFloat(destinationLng)
    };

    // Calculate direct route info between start and destination
    const directDistance = getDistance(startCoords, destCoords);
    const directWalkingTime = calculateTravelTime(directDistance, 'walking');
    const directDrivingTime = calculateTravelTime(directDistance, 'driving');

    res.json({
      status: true,
      code: 200,
      message: "Successfully found route information",
      data: {
        directRoute: {
          distance: {
            meters: directDistance,
            kilometers: (directDistance / 1000).toFixed(2)
          },
          walkingTime: directWalkingTime,
          drivingTime: directDrivingTime
        }
      }
    });

  } catch (error) {
    console.error("Error finding route:", error);
    res.status(500).json({ 
      status: false, 
      code: 500, 
      message: "Server error",
      error: error.message 
    });
  }
}
