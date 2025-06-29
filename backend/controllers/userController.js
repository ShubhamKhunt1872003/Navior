import '../config/env.js';
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/user.js";

const JWT_SECRET = process.env.JWT_SECRET;

// REGISTER
export const register = async (req, res) => {
  try {
    const { full_name, email, password, instagram, facebook, current_location } = req.body;

    if (!full_name || !email || !password || !current_location) {
      return res.status(400).json({
        status: false,
        code: 400,
        message: "Required fields are missing"
      });
    }

     const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[@$!%*#?&])[A-Za-z\d@$!%*#?&]{8,}$/;
    if (!passwordRegex.test(password)) {
      return res.status(400).json({
        status: false,
        code: 400,
        message: "Password must be at least 8 characters long and include at least one letter, one number, and one special character"
      });
    }

    if (!current_location || !current_location.latitude || !current_location.longitude) {
      return res.status(400).json({
        status: false,
        code: 400,
        message: "Current location (latitude & longitude) is required"
      });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({
        status: false,
        code: 409,
        message: "User already exists"
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = new User({
      full_name,
      email,
      password: hashedPassword,
      instagram,
      facebook,
      current_location
    });

    await user.save();

    return res.status(201).json({
      status: true,
      code: 201,
      message: "User registered successfully",
      user_id: user._id
    });

  } catch (error) {
    return res.status(500).json({
      status: false,
      code: 500,
      message: "Registration failed",
      error: error.message
    });
  }
};

// LOGIN
export const login = async (req, res) => {
  try {
    const { email, password,current_location } = req.body;

    if (!email || !password || !current_location) {
      return res.status(400).json({
        status: false,
        code: 400,
        message: "Required fields are missing"
      });
    }

    if (!current_location || !current_location?.latitude || !current_location?.longitude) {
      return res.status(400).json({
        status: false,
        code: 400,
        message: "Current location (latitude & longitude) is required"
      });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({
        status: false,
        code: 401,
        message: "Email not found"
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        status: false,
        code: 401,
        message: "Invalid credentials"
      });
    }

    user.current_location = current_location;
    await user.save();

    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: "7d" });

    return res.status(200).json({
      status: true,
      code: 200,
      message: "Login successful",
      token,
      user: {
        id: user._id,
        full_name: user.full_name,
        email: user.email,
        current_location: user.current_location
      }
    });

  } catch (error) {
    console.log(error.message)
    return res.status(500).json({
      status: false,
      code: 500,
      message: "Login failed",
      error: error.message
    });
  }
};

// GET USER PROFILE
export const getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    
    if (!user) {
      return res.status(404).json({ 
        status: false,
        code: 404,
        message: 'User not found',
      });
    }

    return res.status(200).json({
      status: true,
      code: 200,
      message: 'Profile retrieved successfully',
      data: user
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      status: false,
      code: 500,
      message: 'Server Error',
    });
  }
};

// UPDATE USER PROFILE
export const updateUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ 
        status: false,
        code: 404,
        message: 'User not found',
      });
    }

    // Update fields that are allowed to be updated
    user.full_name = req.body.full_name || user.full_name;
    user.email = req.body.email || user.email;
    user.instagram = req.body.instagram || user.instagram;
    user.facebook = req.body.facebook || user.facebook;
    user.mood = req.body.mood || user.mood;

    // Handle location update
    if (req.body.location) {
      user.current_location = {
        latitude: req.body.location.latitude || user.current_location?.latitude,
        longitude: req.body.location.longitude || user.current_location?.longitude
      };
    }

    const updatedUser = await user.save();


    return res.status(200).json({
      status: true,
      code: 200,
      message: 'Profile updated successfully',
      data: updatedUser
    });
    
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      status: false,
      code: 500,
      message: 'Server Error',
    });
  }
};