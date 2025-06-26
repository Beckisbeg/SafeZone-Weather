import ApiResponse from '../utils/ApiResponse.js';
import ApiError from '../utils/ApiError.js';
import weatherService from '../services/weatherService.js';

/**
 * @desc    Get weather by current location (coordinates)
 * @route   POST /api/location/weather
 * @access  Private
 */
export const getLocationWeather = async (req, res) => {
  const { latitude, longitude, locationName } = req.body;
  
  if (!locationName && (!latitude || !longitude)) {
    throw new ApiError(400, 'Either location name or latitude and longitude are required');
  }

  // Get weather data for the location
  const weatherData = await weatherService.fetchWeatherData(latitude, longitude, locationName);
  
  // Save weather data to database with user ID and search type
  // const savedWeatherData = await weatherService.saveWeatherData(
  //   weatherData, 
  //   req.user?._id, 
  //   'current'
  // );
  
  res.status(200).json(
    new ApiResponse(200, weatherData, 'Weather data retrieved successfully')
  );
};

