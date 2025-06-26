import HealthRecommendation from '../models/HealthRecommendation.js';
import HealthProfile from '../models/HealthProfile.js';
import WeatherData from '../models/WeatherData.js';
import ApiError from '../utils/ApiError.js';
import openAIService from './openAIService.js';


/**
 * Generate health recommendations based on weather and health profile
 * This uses the AI-powered OpenAI service to generate recommendations
 * If AI service fails, falls back to basic recommendations
 * @param {Object} healthProfile - User's health profile
 * @param {Object} weatherData - Weather data
 * @returns {Promise<Array>} Recommendations
 */
async function generateRecommendations(userId, healthProfile, weatherData) {
  // Get recommendation from AI or fallback to basic
  let recommendation;
  try {
    recommendation = await openAIService.generateHealthAdvice(
      userId,
      weatherData,
      healthProfile
    );
  } catch (error) {
    console.error('Error generating AI recommendations:', error);
    // Fallback basic recommendations
    const basicRecs = [];
    if (weatherData.airQuality && weatherData.airQuality.aqi > 100) {
      basicRecs.push({ type: 'Precaution', title: 'Poor Air Quality', description: 'Air quality is poor today. Consider staying indoors.', priority: 'High' });
    }
    if (healthProfile?.respiratoryConditions?.allergies?.length > 0 && weatherData.pollen) {
      const { grass, tree, weed } = weatherData.pollen;
      if ([grass, tree, weed].some(p => p.risk === 'High')) {
        basicRecs.push({ type: 'Precaution', title: 'High Pollen Count', description: 'High pollen levels detected. Consider taking allergy medication.', priority: 'Medium' });
      }
    }
    if (healthProfile?.respiratoryConditions?.asthma && weatherData.current?.humidity > 70) {
      basicRecs.push({ type: 'General', title: 'High Humidity', description: 'High humidity levels may trigger asthma symptoms. Keep your inhaler accessible.', priority: 'Medium' });
    }
    if (basicRecs.length === 0) {
      basicRecs.push({ type: 'General', title: 'Good Conditions', description: 'Weather conditions are favorable for respiratory health today.', priority: 'Low' });
    }
    recommendation = {
      summary: 'Weather conditions may affect respiratory health.',
      riskLevel: 'Moderate',
      healthRiskLevel: { overall: 'Moderate', asthma: 'Moderate', copd: 'Moderate', allergies: 'Moderate' },
      recommendations: basicRecs,
      dailyActions: [
        { title: 'Monitor Symptoms', description: 'Pay attention to any respiratory symptoms and take appropriate action.' },
        { title: 'Check Weather Updates', description: 'Check for weather and air quality updates throughout the day.' }
      ]
    };
  }
  
  // Persist recommendation to database
  try {
    const recDoc = {
      user: userId,
      healthRiskLevel: {
        overall: recommendation.healthRiskLevel?.overall || recommendation.riskLevel,
        asthma: recommendation.healthRiskLevel?.asthma || recommendation.riskLevel,
        copd: recommendation.healthRiskLevel?.copd || recommendation.riskLevel,
        allergies: recommendation.healthRiskLevel?.allergies || recommendation.riskLevel
      },
      recommendations: recommendation.recommendations,
      dailyActions: recommendation.dailyActions,
      notes: recommendation.summary
    };
    const savedRec = await HealthRecommendation.create(recDoc);
    return savedRec;
  } catch (saveError) {
    console.error('Error saving health recommendation:', saveError);
    throw new ApiError(500, 'Error saving health recommendation', saveError);
  }
}



/**
 * Get health recommendations history for a user
 * @param {ObjectId} userId - The user ID
 * @param {Object} options - Query options (limit, page)
 * @returns {Promise<Array>} Array of health recommendations
 */
export const getRecommendationsHistory = async (userId, { limit = 10, page = 1 }) => {
  try {
    const skip = (page - 1) * limit;
    
    const recommendations = await HealthRecommendation.find({ user: userId })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
      
    const total = await HealthRecommendation.countDocuments({ user: userId });
    
    return {
      recommendations,
      pagination: {
        total,
        page,
        limit,
        pages: Math.ceil(total / limit)
      }
    };
  } catch (error) {
    throw new ApiError(500, 'Error retrieving health recommendations history', error);
  }
};




export default {
  generateRecommendations,
  getRecommendationsHistory,
};
