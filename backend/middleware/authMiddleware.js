// middleware/authMiddleware.js
import jwt from 'jsonwebtoken';
import User from '../models/user.js';

const JWT_SECRET = process.env.JWT_SECRET;

const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      // Get token from header
      token = req.headers.authorization.split(' ')[1];

      // Verify token
      const decoded = jwt.verify(token, JWT_SECRET);

      // Get user from token
      req.user = await User.findById(decoded.id).select('-password');

      if (!req.user) {
        return res.status(404).json({
          status: false,
          code: 404,
          message: 'User not found',
          data: null
        });
      }

      return next();
    } catch (error) {
      console.error(error);
      return res.status(401).json({
        status: false,
        code: 401,
        message: 'Not authorized, token failed',
        data: null
      });
    }
  }

  if (!token) {
    return res.status(401).json({
      status: false,
      code: 401,
      message: 'Not authorized, no token provided',
      data: null
    });
  }
};

export { protect };