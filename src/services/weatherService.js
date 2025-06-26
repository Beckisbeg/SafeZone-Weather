import axios from 'axios';
import config from '../config/config.js';
import WeatherData from '../models/WeatherData.js';
import LocationHistory from '../models/LocationHistory.js';
import ApiError from '../utils/ApiError.js';

/**
 * Service for fetching and processing weather data
 */
class WeatherService {

  /**
   * Save weather data to database
   * @param {Object} weatherData - Processed weather data
   * @param {String} userId - User ID who requested the weather data
   * @param {String} searchType - Type of search ('current' or 'search')
   * @returns {Promise<Object>} Saved weather data
   */
  async saveWeatherData(weatherData, userId = null, searchType = 'search') {
    try {
      // Save weather data
      const newWeatherData = new WeatherData(weatherData);
      await newWeatherData.save();
      
      // If user ID is provided, save to location history
      if (userId) {
        const locationHistory = new LocationHistory({
          user: userId,
          location: weatherData.location,
          searchType: searchType,
          weatherDataRef: newWeatherData._id
        });
        await locationHistory.save();
      }
      
      return newWeatherData;
    } catch (error) {
      console.error('Error saving weather data:', error);
      throw new ApiError(500, 'Error saving weather data', error);
    }
  }

  /**
   * Get weather history for a user
   * @param {String} userId - User ID to filter history
   * @param {Number} limit - Number of records to return
   * @returns {Promise<Array>} Weather history
   */
  async getWeatherHistory(userId, limit = 10) {
    try {
      if (!userId) {
        // If no user ID, just return recent weather data
        return await WeatherData.find()
          .sort({ createdAt: -1 })
          .limit(limit);
      }
      
      // Get location history for the user with populated weather data
      const locationHistory = await LocationHistory.find({ user: userId })
        .populate('weatherDataRef')
        .sort({ createdAt: -1 })
        .limit(limit);
      
      return locationHistory;
    } catch (error) {
      console.error('Error fetching weather history:', error);
      throw new ApiError(500, 'Error fetching weather history', error);
    }
  }

  /**
   * Fetch weather data from API
   * @param {Number} lat - Latitude
   * @param {Number} lon - Longitude
   * @param {String} locationName - Location name (used if lat/lon not provided)
   * @returns {Promise<Object>} Weather data from API
   */
  async fetchWeatherData(lat, lon, locationName) {
    try {
      const apiKey = config.WEATHER_API_KEY;
      const query = (lat && lon) ? `${lat},${lon}` : locationName;
      
      if (!query) {
        throw new ApiError(400, 'Location information is required');
      }
      
      const url = `https://api.weatherapi.com/v1/current.json?key=${apiKey}&q=${query}&aqi=yes`;
      
      const response = await axios.get(url);
      
      if (!response.data) {
        throw new ApiError(500, 'Failed to fetch weather data from external API');
      }
      
      return response.data;
    } catch (error) {
      if (error.response) {
        throw new ApiError(
          error.response.status,
          error.response.data.error?.message || 'Error fetching weather data',
          error
        );
      }
      throw new ApiError(500, 'Error fetching weather data from API', error);
    }
  }

  /**
   * Get risk level string
   * @param {Number} level - Risk level (0-4)
   * @returns {String} Risk level string
   */
  getRiskLevel(level) {
    const riskLevels = ['Low', 'Moderate', 'High', 'Very High', 'Extreme'];
    return riskLevels[level] || 'Low';
  }

  /**
   * Get AQI risk level
   * @param {Number} aqi - Air Quality Index
   * @returns {String} AQI risk level
   */
  getAqiRisk(aqi) {
    if (aqi <= 50) return 'Good';
    if (aqi <= 100) return 'Moderate';
    if (aqi <= 150) return 'Unhealthy for Sensitive Groups';
    if (aqi <= 200) return 'Unhealthy';
    if (aqi <= 300) return 'Very Unhealthy';
    return 'Hazardous';
  }

  /**
   * Get health implications based on air quality
   * @param {Number} level - AQI level category (0-5)
   * @returns {String} Health implications
   */
  getHealthImplications(level) {
    const implications = [
      'Air quality is considered satisfactory, and air pollution poses little or no risk.',
      'Air quality is acceptable; however, for some pollutants there may be a moderate health concern for a very small number of people.',
      'Members of sensitive groups may experience health effects. The general public is not likely to be affected.',
      'Everyone may begin to experience health effects; members of sensitive groups may experience more serious health effects.',
      'Health warnings of emergency conditions. The entire population is more likely to be affected.',
      'Health alert: everyone may experience more serious health effects.'
    ];
    
    return implications[level] || implications[0];
  }

  /**
   * Get health recommendations based on air quality
   * @param {Number} level - AQI level category (0-5)
   * @returns {String} Health recommendations
   */
  getHealthRecommendations(level) {
    const recommendations = [
      'It\'s a great day to be active outside.',
      'Unusually sensitive people should consider reducing prolonged or heavy exertion.',
      'People with respiratory or heart disease, the elderly and children should limit prolonged exertion.',
      'People with respiratory or heart disease, the elderly and children should avoid prolonged exertion; everyone else should limit prolonged exertion.',
      'People with respiratory or heart disease, the elderly and children should avoid any outdoor activity; everyone else should avoid prolonged exertion.',
      'Everyone should avoid all outdoor exertion.'
    ];
    
    return recommendations[level] || recommendations[0];
  }

  /**
   * Get weather for location coordinates
   * @param {Array} coordinates - [longitude, latitude] coordinates
   * @returns {Promise<Object>} Weather data
   */
  async getWeatherForLocation(coordinates) {
    try {
      if (!coordinates || !Array.isArray(coordinates) || coordinates.length !== 2) {
        throw new ApiError(400, 'Invalid location coordinates');
      }
      
      const [longitude, latitude] = coordinates;
      
      // Fetch weather data from API
      const externalData = await this.fetchWeatherData(latitude, longitude);
      
      // Process the data
      const weatherData = this.processWeatherData(externalData);
      
      // Save the data (but don't associate with a user)
      return await this.saveWeatherData(weatherData);
    } catch (error) {
      if (error instanceof ApiError) throw error;
      throw new ApiError(500, 'Error getting weather for location', error);
    }
  }

  /**
   * Get weather forecast for a location
   * @param {Number} lat - Latitude
   * @param {Number} lon - Longitude
   * @param {Number} days - Number of forecast days (1-7)
   * @returns {Promise<Object>} Weather forecast data
   */
  async getWeatherForecast(lat, lon, days = 3) {
    try {
      const apiKey = config.WEATHER_API_KEY;
      const url = `https://api.weatherapi.com/v1/forecast.json?key=${apiKey}&q=${lat},${lon}&days=${days}&aqi=yes`;
      
      const response = await axios.get(url);
      
      if (!response.data) {
        throw new ApiError(500, 'Failed to fetch forecast data from external API');
      }
      
      // Process and format the forecast data
      const forecastData = this.processForecastData(response.data);
      
      return forecastData;
    } catch (error) {
      if (error.response) {
        throw new ApiError(
          error.response.status,
          error.response.data.error?.message || 'Error fetching forecast data',
          error
        );
      }
      throw new ApiError(500, 'Error fetching forecast data from API', error);
    }
  }

  /**
   * Process weather data from API response
   * @param {Object} externalData - Weather data from API
   * @returns {Object} Processed weather data
   */
  processWeatherData(externalData) {
    const { location, current } = externalData;
    
    // Process air quality data
    const airQuality = current.air_quality ? {
      co: current.air_quality.co,
      no2: current.air_quality.no2,
      o3: current.air_quality.o3,
      so2: current.air_quality.so2,
      pm2_5: current.air_quality.pm2_5,
      pm10: current.air_quality.pm10,
      'us-epa-index': current.air_quality['us-epa-index'],
      'gb-defra-index': current.air_quality['gb-defra-index'],
      mainPollutant: this.getMainPollutant(current.air_quality),
      healthImplications: this.getHealthImplications(current.air_quality['us-epa-index'] - 1),
      healthRecommendations: this.getHealthRecommendations(current.air_quality['us-epa-index'] - 1)
    } : {};
    
    return {
      location: {
        name: location.name,
        region: location.region,
        country: location.country,
        lat: location.lat,
        lon: location.lon,
        tz_id: location.tz_id,
        localtime_epoch: location.localtime_epoch,
        localtime: location.localtime
      },
      current: {
        last_updated_epoch: current.last_updated_epoch,
        last_updated: current.last_updated,
        temp_c: current.temp_c,
        temp_f: current.temp_f,
        is_day: current.is_day,
        condition: current.condition,
        wind_mph: current.wind_mph,
        wind_kph: current.wind_kph,
        wind_degree: current.wind_degree,
        wind_dir: current.wind_dir,
        pressure_mb: current.pressure_mb,
        pressure_in: current.pressure_in,
        precip_mm: current.precip_mm,
        precip_in: current.precip_in,
        humidity: current.humidity,
        cloud: current.cloud,
        feelslike_c: current.feelslike_c,
        feelslike_f: current.feelslike_f,
        windchill_c: current.windchill_c || current.feelslike_c,
        windchill_f: current.windchill_f || current.feelslike_f,
        heatindex_c: current.heatindex_c || current.feelslike_c,
        heatindex_f: current.heatindex_f || current.feelslike_f,
        dewpoint_c: current.dewpoint_c,
        dewpoint_f: current.dewpoint_f,
        vis_km: current.vis_km,
        vis_miles: current.vis_miles,
        uv: current.uv,
        gust_mph: current.gust_mph,
        gust_kph: current.gust_kph
      },
      air_quality: airQuality
    };
  }

  /**
   * Process forecast data from API response
   * @param {Object} forecastData - Forecast data from API
   * @returns {Object} Processed forecast data
   */
  processForecastData(forecastData) {
    const { location, current, forecast } = forecastData;
    
    return {
      location: {
        name: location.name,
        region: location.region,
        country: location.country,
        lat: location.lat,
        lon: location.lon,
        tz_id: location.tz_id,
        localtime: location.localtime
      },
      current: this.processWeatherData({ location, current }).current,
      forecast: forecast.forecastday.map(day => ({
        date: day.date,
        temperature: {
          min: day.day.mintemp_c,
          max: day.day.maxtemp_c,
          avg: day.day.avgtemp_c
        },
        humidity: day.day.avghumidity,
        condition: day.day.condition,
        wind_max_kph: day.day.maxwind_kph,
        precip_mm: day.day.totalprecip_mm,
        uv: day.day.uv,
        chance_of_rain: day.day.daily_chance_of_rain,
        air_quality: day.day.air_quality 
          ? this.processAirQuality(day.day.air_quality) 
          : this.estimateAirQuality(day.hour),
        pollen: this.estimatePollenLevels(day.hour)
      }))
    };
  }

  /**
   * Process air quality data
   * @param {Object} airQuality - Air quality data
   * @returns {Object} Processed air quality data
   */
  processAirQuality(airQuality) {
    if (!airQuality) return null;
    
    return {
      'us-epa-index': airQuality['us-epa-index'],
      'gb-defra-index': airQuality['gb-defra-index'],
      pm2_5: airQuality.pm2_5,
      pm10: airQuality.pm10,
      o3: airQuality.o3,
      no2: airQuality.no2,
      so2: airQuality.so2,
      co: airQuality.co,
      mainPollutant: this.getMainPollutant(airQuality),
      risk: this.getAqiRisk(airQuality['us-epa-index']),
      healthImplications: this.getHealthImplications(airQuality['us-epa-index'] - 1),
      healthRecommendations: this.getHealthRecommendations(airQuality['us-epa-index'] - 1)
    };
  }

  /**
   * Estimate air quality from hourly data
   * @param {Array} hourlyData - Hourly forecast data
   * @returns {Object} Estimated air quality data
   */
  estimateAirQuality(hourlyData) {
    // Look for air quality data in noon hour
    const noonHour = hourlyData.find(hour => {
      const hourNum = new Date(hour.time).getHours();
      return hourNum === 12 || hourNum === 13;
    }) || hourlyData[0];
    
    if (noonHour.air_quality) {
      return this.processAirQuality(noonHour.air_quality);
    }
    
    // If no air quality data available, return null
    return null;
  }

  /**
   * Estimate pollen levels from weather data
   * @param {Array} hourlyData - Hourly forecast data
   * @returns {Object} Estimated pollen levels
   */
  estimatePollenLevels(hourlyData) {
    // This is a simplification as the API might not provide actual pollen data
    // In a real implementation, you would use actual pollen data from a specific API
    
    // Look for data in noon hour
    const noonHour = hourlyData.find(hour => {
      const hourNum = new Date(hour.time).getHours();
      return hourNum === 12 || hourNum === 13;
    }) || hourlyData[0];
    
    const temp = noonHour.temp_c || 20;
    const humidity = noonHour.humidity || 50;
    const precipMm = noonHour.precip_mm || 0;
    const month = new Date(noonHour.time).getMonth(); // 0-11
    
    // Seasonal factors (Northern Hemisphere)
    const isSpring = month >= 2 && month <= 4;  // March-May
    const isSummer = month >= 5 && month <= 7;  // June-August
    const isFall = month >= 8 && month <= 10;   // September-November
    
    // Estimate grass pollen (higher in summer)
    let grassLevel = 1; // Low by default
    if (isSummer && temp > 20 && humidity > 40 && precipMm < 2) {
      grassLevel = 4; // High in warm, dry summer
    } else if ((isSpring || isSummer) && temp > 15 && humidity > 40 && precipMm < 5) {
      grassLevel = 3; // Medium-high in spring/summer
    } else if (isSummer) {
      grassLevel = 2; // Medium in other summer conditions
    }
    
    // Estimate tree pollen (higher in spring)
    let treeLevel = 1; // Low by default
    if (isSpring && temp > 15 && humidity > 35 && precipMm < 2) {
      treeLevel = 4; // High in warm, dry spring
    } else if (isSpring && temp > 10) {
      treeLevel = 3; // Medium-high in other spring conditions
    } else if (isSummer && temp > 20) {
      treeLevel = 2; // Medium in early summer
    }
    
    // Estimate weed pollen (higher in late summer/fall)
    let weedLevel = 1; // Low by default
    if (isFall && temp > 15 && humidity > 30 && precipMm < 3) {
      weedLevel = 4; // High in warm, dry fall
    } else if ((isSummer || isFall) && temp > 18) {
      weedLevel = 3; // Medium-high in late summer and fall
    } else if (isFall) {
      weedLevel = 2; // Medium in other fall conditions
    }
    
    // Estimate mold (higher in damp conditions)
    let moldLevel = 1; // Low by default
    if (humidity > 70 && temp > 15) {
      moldLevel = 4; // High in warm, humid conditions
    } else if (humidity > 60 && temp > 10) {
      moldLevel = 3; // Medium-high in moderately humid
    } else if (precipMm > 5 || humidity > 50) {
      moldLevel = 2; // Medium in damp conditions
    }
    
    // If raining, reduce pollen levels
    if (precipMm > 3) {
      grassLevel = Math.max(1, grassLevel - 2);
      treeLevel = Math.max(1, treeLevel - 2);
      weedLevel = Math.max(1, weedLevel - 2);
    }
    
    return {
      grass: grassLevel,
      tree: treeLevel,
      weed: weedLevel,
      mold: moldLevel,
      overall: Math.max(grassLevel, treeLevel, weedLevel, moldLevel)
    };
  }

  /**
   * Get main pollutant from air quality data
   * @param {Object} airQuality - Air quality data
   * @returns {String} Main pollutant
   */
  getMainPollutant(airQuality) {
    if (!airQuality) return 'Unknown';
    
    const pollutants = {
      'co': 'Carbon Monoxide',
      'no2': 'Nitrogen Dioxide',
      'o3': 'Ozone',
      'so2': 'Sulfur Dioxide',
      'pm2_5': 'PM2.5',
      'pm10': 'PM10'
    };
    
    // Create normalized values for comparison
    // Different pollutants have different scales
    const normalizedValues = {
      'co': airQuality.co ? airQuality.co / 10000 : 0, // CO is usually measured in ppb
      'no2': airQuality.no2 ? airQuality.no2 / 100 : 0,
      'o3': airQuality.o3 ? airQuality.o3 / 100 : 0,
      'so2': airQuality.so2 ? airQuality.so2 / 100 : 0,
      'pm2_5': airQuality.pm2_5 ? airQuality.pm2_5 / 35 : 0, // WHO guideline for PM2.5 is 35 μg/m³
      'pm10': airQuality.pm10 ? airQuality.pm10 / 50 : 0  // WHO guideline for PM10 is 50 μg/m³
    };
    
    let highestNormalizedValue = -1;
    let mainPollutant = 'Unknown';
    
    for (const [key, value] of Object.entries(normalizedValues)) {
      if (value > highestNormalizedValue) {
        highestNormalizedValue = value;
        mainPollutant = pollutants[key];
      }
    }
    
    return mainPollutant;
  }

  /**
   * Get weather by user's current location
   * @param {String} userId - User ID
   * @returns {Promise<Object>} Weather data
   */
  async getWeatherForUser(userId) {
    try {
      // Find user's latest location
      const latestLocation = await LocationHistory.findOne({ user: userId })
        .sort({ createdAt: -1 })
        .limit(1);
      
      if (!latestLocation) {
        throw new ApiError(404, 'No location history found for this user');
      }
      
      // Get weather for the location
      return await this.getWeatherForLocation(latestLocation.location.coordinates);
    } catch (error) {
      if (error instanceof ApiError) throw error;
      throw new ApiError(500, 'Error getting weather for user', error);
    }
  }
}

export default new WeatherService();
