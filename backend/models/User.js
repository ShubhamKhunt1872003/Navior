import { Schema, model } from "mongoose";
import mongoose from 'mongoose';
const userSchema = new Schema({
    full_name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    instagram: { type: String, default: null },
    facebook: { type: String, default: null },
    mood: { type: String, default: "Relaxed" },
    current_location: {
        latitude: { type: Number, required: true },
        longitude: { type: Number, required: true }
    }
}, { timestamps: true });

export default mongoose.models?.User || mongoose.model('User', userSchema);
