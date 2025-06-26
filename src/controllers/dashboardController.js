import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/ApiResponse.js';
import notificationService from '../services/notificationService.js';
import LocationHistory from '../models/LocationHistory.js';
import HealthProfile from '../models/HealthProfile.js';
import HealthRecommendation from '../models/HealthRecommendation.js';


/**
 * Get recent location searches for a user
 * @param {String} userId - User ID
 * @param {Number} limit - Number of searches to return
 * @returns {Promise<Array>} Recent searches
 */
async function getRecentSearches(userId, limit = 5) {
  const recentSearches = await LocationHistory.find({ user: userId })
    .sort({ createdAt: -1 })
    .limit(limit);
  
  return recentSearches.map(search => ({
    id: search._id,
    location: {
      city: search.location.city,
      state: search.location.state,
      country: search.location.country
    },
    searchType: search.searchType,
    date: search.createdAt
  }));
}

/**
 * @desc    Get dashboard data for a user
 * @route   GET /api/dashboard
 * @access  Private
 */
const getDashboardData = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  
  // Get user's most recent weather data
  const recentLocationHistory = await LocationHistory.findOne({ user: userId })
    .sort({ createdAt: -1 })
    .populate('weatherDataRef');
  
  // Get user's health profile
  const healthProfile = await HealthProfile.findOne({ user: userId });
  
  // If no recent location data, return an appropriate response
  if (!recentLocationHistory || !recentLocationHistory.weatherDataRef) {
    return res.status(200).json(
      new ApiResponse(200, {
        message: 'No weather data available. Please search for a location first.',
        healthProfile
      }, 'Dashboard data retrieved')
    );
  }
  
  // Get health recommendations based on health profile and weather data
  // const recommendations = await generateHealthRecommendations(
  //   userId,
  //   healthProfile, 
  //   recentLocationHistory.weatherDataRef
  // );
  
  // Get recent notifications
  const notifications = await notificationService.getUserNotifications(userId, { limit: 5, onlyUnread: true });
  
  // Check if we need to create a new notification based on weather conditions
  if (recentLocationHistory.weatherDataRef) {
    await notificationService.createWeatherAlert(
      userId, 
      recentLocationHistory.weatherDataRef, 
      healthProfile
    );
  }
  
  // Get recent health recommendations from the database
  const recentHealthRecommendations = await HealthRecommendation.find({ user: userId })
    .sort({ createdAt: -1 })
    .limit(5);
  
  // Prepare dashboard data
  const dashboardData = {
    currentWeather: recentLocationHistory.weatherDataRef,
    healthProfile,
    // recommendations,
    recentSearches: await getRecentSearches(userId, 5),
    notifications,
    recentHealthRecommendations
  };
  
  res.status(200).json(
    new ApiResponse(200, dashboardData, 'Dashboard data retrieved successfully')
  );
});





export { 
  getDashboardData, 
};
