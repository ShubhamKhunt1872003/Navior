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
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        status: false,
        code: 400,
        message: "Email and password are required"
      });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({
        status: false,
        code: 401,
        message: "Invalid credentials"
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
    console.log(JWT_SECRET)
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
