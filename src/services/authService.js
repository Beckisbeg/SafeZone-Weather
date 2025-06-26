import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import jwt from 'jsonwebtoken';
import config from '../config/config.js';

class AuthService {
  /**
   * Register a new user
   * @param {Object} userData - User registration data
   * @returns {Object} Newly created user
   */
  async register(userData) {
    // Check if user already exists
    const userExists = await User.findOne({ email: userData.email });
    
    if (userExists) {
      throw new ApiError('User with this email already exists', 400);
    }
    
    // Create user
    const user = await User.create(userData);
    
    // Generate tokens
    const accessToken = user.generateAccessToken();
    const refreshToken = user.generateRefreshToken();
    
    // Save refresh token to user
    await user.save();
    
    // Return user and tokens
    return {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        location: user.location,
        notificationPreferences: user.notificationPreferences
      },
      accessToken,
      refreshToken
    };
  }
  
  /**
   * Login a user
   * @param {string} email - User email
   * @param {string} password - User password
   * @returns {Object} User and tokens
   */
  async login(email, password) {
    // Check if user exists
    const user = await User.findOne({ email }).select('+password');
    
    if (!user) {
      throw new ApiError('Invalid credentials', 401);
    }
    
    // Check if password matches
    const isMatch = await user.matchPassword(password);
    
    if (!isMatch) {
      throw new ApiError('Invalid credentials', 401);
    }
    
    // Generate tokens
    const accessToken = user.generateAccessToken();
    const refreshToken = user.generateRefreshToken();
    
    // Save refresh token to user
    await user.save();
    
    // Return user and tokens
    return {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        location: user.location,
        notificationPreferences: user.notificationPreferences
      },
      accessToken,
      refreshToken
    };
  }
  
  /**
   * Refresh access token using refresh token
   * @param {string} refreshToken - Refresh token
   * @returns {Object} New access token
   */
  async refreshToken(refreshToken) {
    try {
      // Verify refresh token
      const decoded = jwt.verify(refreshToken, config.REFRESH_TOKEN_SECRET);
      
      // Find user with the refresh token
      const user = await User.findById(decoded.id).select('+refreshToken');
      
      if (!user || user.refreshToken !== refreshToken) {
        throw new ApiError('Invalid refresh token', 401);
      }
      
      // Generate new tokens
      const accessToken = user.generateAccessToken();
      const newRefreshToken = user.generateRefreshToken();
      
      // Save new refresh token
      await user.save();
      
      return {
        accessToken,
        refreshToken: newRefreshToken
      };
    } catch (error) {
      throw new ApiError('Invalid refresh token', 401);
    }
  }
  
  /**
   * Logout a user
   * @param {string} userId - User ID
   * @returns {boolean} Logout success
   */
  async logout(userId) {
    // Find user and clear refresh token
    const user = await User.findById(userId).select('+refreshToken');
    
    if (!user) {
      throw new ApiError('User not found', 404);
    }
    
    // Clear refresh token
    user.refreshToken = undefined;
    await user.save();
    
    return true;
  }
  
  /**
   * Get current user
   * @param {string} userId - User ID
   * @returns {Object} User data
   */
  async getCurrentUser(userId) {
    const user = await User.findById(userId);
    
    if (!user) {
      throw new ApiError('User not found', 404);
    }
    
    return {
      id: user._id,
      name: user.name,
      email: user.email,
      location: user.location,
      notificationPreferences: user.notificationPreferences
    };
  }
  
}

export default new AuthService();
