import mongoose from 'mongoose';
import { Schema, model } from "mongoose";
const favoriteSchema = new Schema({
  user: { 
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true 
  },
  place: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Place',
    required: true
  }
}, { 
  timestamps: true 
});

// Compound index to ensure unique user-place pairs
favoriteSchema.index({ user: 1, place: 1 }, { unique: true });

export default  mongoose.models?.Favorite || mongoose.model('Favorite', favoriteSchema);