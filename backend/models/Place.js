import mongoose from 'mongoose';
import { Schema, model } from "mongoose";

const placeSchema = new Schema({
  name: { type: String },
  type: { type: String },
  coordinates: {
    latitude: { type: Number },
    longitude: { type: Number },
  },
  location: {
    street: { type: String },
    house_number: { type: String },
    postcode: { type: String },
    city: { type: String },
  },
  contact: {
    phone: { type: String },
    website: { type: String },
  },
  opening_hours: { type: String },
  features: {
    cuisine: { type: String },
    diet: {
      vegetarian: { type: String },
      vegan: { type: String },
    },
    takeaway: { type: String },
    wheelchair_accessible: { type: String },
    internet_access: { type: String },
    outdoor_seating: { type: String },
  },
  payment_methods: {
    cash: { type: String },
    credit_cards: { type: String },
  },
  artwork_details: {
    artist_name: { type: String },
  }
}, {
  timestamps: true,
  minimize: true // removes empty nested objects before saving
});

export default mongoose.models?.Place || mongoose.model("Place", placeSchema);
