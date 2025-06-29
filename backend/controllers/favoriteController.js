// controllers/favoriteController.js
import Favorite from '../models/favorite.js';
import mongoose from 'mongoose'; 
const { ObjectId } = mongoose.Types; // Helper for ObjectId conversion

//ADD FAVORITE
export const addFavorite = async (req, res) => {
  try {
    const { placeId } = req.body;

    // Validate if placeId is a valid MongoDB ObjectId
    if (!mongoose.Types.ObjectId.isValid(placeId)) {
      return res.status(400).json({
        status: false,
        code: 400,
        message: 'Invalid placeId format',
        data: null,
      });
    }

    // Check if already favorited
    const existingFavorite = await Favorite.findOne({
      user: req.user._id,
      place: new ObjectId(placeId), // Convert string to ObjectId
    });

    if (existingFavorite) {
      return res.status(409).json({
        status: false,
        code: 409,
        message: 'Place is already in favorites',
        data: null,
      });
    }

    // Create new favorite with ObjectId
    const favorite = await Favorite.create({
      user: req.user._id,
      place: new ObjectId(placeId), // Convert string to ObjectId
    });

    // Populate place details
    await favorite.populate('place');

    res.status(201).json({
      status: true,
      code: 201,
      message: 'Successfully added to favorites',
      data: favorite,
    });
  } catch (error) {
    console.error('Error adding favorite:', error);
    res.status(500).json({
      status: false,
      code: 500,
      message: 'Internal server error while adding favorite',
      data: null,
    });
  }
};


// REMOVE FAVORITE
export const removeFavorite = async (req, res) => {
  try {
    const { placeId } = req.params;

    // Validate if placeId is a valid MongoDB ObjectId
    if (!mongoose.Types.ObjectId.isValid(placeId)) {
      return res.status(400).json({
        status: false,
        code: 400,
        message: 'Invalid placeId format',
        data: null,
      });
    }

    // Convert string placeId to ObjectId and find/delete
    const favorite = await Favorite.findOneAndDelete({
      user: req.user._id,
      place: new ObjectId(placeId), // Convert to ObjectId
    });

    if (!favorite) {
      return res.status(404).json({
        status: false,
        code: 404,
        message: 'Favorite not found',
        data: null,
      });
    }

    res.status(200).json({
      status: true,
      code: 200,
      message: 'Successfully removed from favorites',
      data: { removedFavoriteId: placeId }, // Return original string ID
    });

  } catch (error) {
    console.error('Error removing favorite:', error);
    res.status(500).json({
      status: false,
      code: 500,
      message: 'Internal server error while removing favorite',
      data: null,
    });
  }
};


