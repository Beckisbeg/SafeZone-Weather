import jwt from 'jsonwebtoken';
import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';
import User from '../models/User.js';
import config from '../config/config.js';

// Protect routes - require authentication
export const protect = asyncHandler(async (req, res, next) => {
  let token;

  // Check for token in Authorization header
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    // Get token from header
    token = req.headers.authorization.split(' ')[1];
  }

  // Check if token exists
  if (!token) {
    return next(new ApiError('Not authorized to access this route', 401));
  }

  try {
    // Verify token
    const decoded = jwt.verify(token, config.JWT_SECRET);

    // Set user in request
    req.user = await User.findById(decoded.id);

    if (!req.user) {
      return next(new ApiError('User not found', 404));
    }

    next();
  } catch (error) {
    // Handle expired token
    if (error.name === 'TokenExpiredError') {
      return next(new ApiError('Token expired, please login again', 401));
    }
    
    // Handle other token errors
    return next(new ApiError('Not authorized to access this route', 401));
  }
});
