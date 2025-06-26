import asyncHandler from '../utils/asyncHandler.js';
import healthRecommendationService from '../services/healthRecommendationService.js';
import weatherService from '../services/weatherService.js';
import HealthProfile from '../models/HealthProfile.js';
import ApiResponse from '../utils/ApiResponse.js';
import ApiError from '../utils/ApiError.js';


/**
 * @desc    Generate new health recommendation
 * @route   POST /api/health-recommendations/generate
 * @access  Private
 */
export const generateRecommendation = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { location } = req.body;
  
  if (!location || (!location.name && !location.coordinates)) {
    throw new ApiError('Location name or coordinates are required', 400);
  }
  
  // Get user's health profile
  const healthProfile = await HealthProfile.findOne({ user: userId });
  if (!healthProfile) {
    throw new ApiError('Health profile not found. Please complete your health profile', 404);
  }
  
  // Get weather data for location
  const lat = location.coordinates?.latitude;
  const lon = location.coordinates?.longitude;
  const name = location.name;
  const weatherData = await weatherService.fetchWeatherData(lat, lon, name);
  console.log('Weather Data:', weatherData);
  if (!weatherData) {
    throw new ApiError('Unable to retrieve weather data', 500);
  }
  
  // Generate health recommendation
  const recommendation = await healthRecommendationService.generateRecommendations(
    userId, 
    healthProfile,
    weatherData, 
  );
  
  return ApiResponse.success(
    res,
    recommendation,
    'Health recommendation generated successfully',
    201
  );
});

/**
 * @desc    Get health recommendations history
 * @route   GET /api/health-recommendations/history
 * @access  Private
 */
export const getRecommendationsHistory = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { page = 1, limit = 10 } = req.query;
  
  const options = {
    page: parseInt(page, 10),
    limit: parseInt(limit, 10)
  };
  
  const result = await healthRecommendationService.getRecommendationsHistory(userId, options);
  
  return ApiResponse.success(
    res,
    result,
    'Health recommendations history retrieved successfully',
    200
  );
});


export default {
  generateRecommendation,
  getRecommendationsHistory,
};
