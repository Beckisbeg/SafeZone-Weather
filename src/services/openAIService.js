import axios from 'axios';
import config from '../config/config.js';
import HealthProfile from '../models/HealthProfile.js';
import HealthRecommendation from '../models/HealthRecommendation.js';
import OpenAI from 'openai';

/**
 * Service for generating AI-powered health advice and recommendations
 */
class OpenAIService {
  /**
   * Generate health advice and recommendations based on weather data and health profile
   * @param {String} userId - User ID
   * @param {Object} weatherData - Weather data
   * @param {Object} healthProfile - User's health profile (optional)
   * @returns {Promise<Object>} AI-generated health advice
   */
  async generateHealthAdvice(userId, weatherData, healthProfile = null) {
    try {
      // If no health profile provided, try to fetch it
      if (!healthProfile && userId) {
        healthProfile = await HealthProfile.findOne({ user: userId });
      }

      // Prepare the prompt for OpenAI
      const prompt = this.createPrompt(weatherData, healthProfile);
      
      // Call OpenAI API
      const response = await this.callOpenAI(prompt);
      
      // Parse and structure the response
      const structuredAdvice = this.parseOpenAIResponse(response);
      
      // Save the recommendation to the database
      if (userId) {
        await this.saveHealthRecommendation(userId, weatherData, structuredAdvice);
      }
      
      return structuredAdvice;
    } catch (error) {
      console.log('Error generating health advice:', error);
      
      // Return fallback recommendations if AI fails
      return this.getFallbackRecommendations(weatherData, healthProfile);
    }
  }

  /**
   * Determine the main pollutant based on highest concentration
   * @param {Object} airQuality - Air quality metrics
   * @returns {String|null} Main pollutant key or null
   */
  getMainPollutant(airQuality) {
    if (!airQuality) return null;
    const keys = ['pm2_5', 'pm10', 'o3', 'no2', 'so2', 'co'];
    let main = null;
    let maxVal = -Infinity;
    keys.forEach(key => {
      const val = airQuality[key];
      if (typeof val === 'number' && val > maxVal) {
        maxVal = val;
        main = key;
      }
    });
    return main;
  }

  /**
   * Create a prompt for OpenAI based on weather data and health profile
   * @param {Object} weatherData - Weather data
   * @param {Object} healthProfile - User's health profile
   * @returns {String} Prompt for OpenAI
   */
  createPrompt(weatherData, healthProfile) {
    // Extract relevant weather information
    const weather = {
      location: weatherData.location ? {
        name: weatherData.location.name,
        region: weatherData.location.region,
        country: weatherData.location.country,
        localtime: weatherData.location.localtime
      } : 'Unknown location',
      current: weatherData.current ? {
        temperature: weatherData.current.temp_c,
        feelsLike: weatherData.current.feelslike_c,
        humidity: weatherData.current.humidity,
        pressure: weatherData.current.pressure_mb,
        windSpeed: weatherData.current.wind_kph,
        windDirection: weatherData.current.wind_dir,
        description: weatherData.current.condition.text,
        uvIndex: weatherData.current.uv,
        precipitation: weatherData.current.precip_mm,
        visibility: weatherData.current.vis_km,
        cloud: weatherData.current.cloud
      } : {},
      airQuality: weatherData.current?.air_quality ? {
        co: weatherData.current.air_quality.co,
        no2: weatherData.current.air_quality.no2,
        o3: weatherData.current.air_quality.o3,
        so2: weatherData.current.air_quality.so2,
        pm2_5: weatherData.current.air_quality.pm2_5,
        pm10: weatherData.current.air_quality.pm10,
        epaIndex: weatherData.current.air_quality['us-epa-index'],
        defraIndex: weatherData.current.air_quality['gb-defra-index'],
        mainPollutant: this.getMainPollutant(weatherData.current.air_quality)
      } : {},
      pollen: weatherData.pollen || {}
    };

    // Extract relevant health information
    const health = healthProfile ? {
      respiratoryConditions: healthProfile.respiratoryConditions || {},
      settings: healthProfile.settings || {}
    } : null;

    // Create the prompt
    let prompt = `You are a medical and weather expert providing personalized health advice. 
    
WEATHER CONDITIONS:
Location: ${weather.location.name}, ${weather.location.region}, ${weather.location.country}
Local time: ${weather.location.localtime}
Current temperature: ${weather.current.temperature}°C, feels like ${weather.current.feelsLike}°C
Humidity: ${weather.current.humidity}%
Wind: ${weather.current.windSpeed} km/h, direction: ${weather.current.windDirection}
Precipitation: ${weather.current.precipitation} mm
Visibility: ${weather.current.visibility} km
Cloud cover: ${weather.current.cloud}%
Weather description: ${weather.current.description}
UV Index: ${weather.current.uvIndex}

AIR QUALITY:
US EPA Air Quality Index: ${weather.airQuality.epaIndex || 'Unknown'} (1=Good, 2=Moderate, 3=Unhealthy for sensitive groups, 4=Unhealthy, 5=Very Unhealthy, 6=Hazardous)
UK DEFRA Index: ${weather.airQuality.defraIndex || 'Unknown'}
PM2.5: ${weather.airQuality.pm2_5 || 'Unknown'} μg/m³
PM10: ${weather.airQuality.pm10 || 'Unknown'} μg/m³
Ozone (O3): ${weather.airQuality.o3 || 'Unknown'} μg/m³
Nitrogen Dioxide (NO2): ${weather.airQuality.no2 || 'Unknown'} μg/m³
Sulfur Dioxide (SO2): ${weather.airQuality.so2 || 'Unknown'} μg/m³
Carbon Monoxide (CO): ${weather.airQuality.co || 'Unknown'} μg/m³
Main pollutant: ${weather.airQuality.mainPollutant || 'Unknown'}
`;

    // Add pollen information if available
    if (weather.pollen) {
      prompt += `
POLLEN LEVELS:
Grass: ${weather.pollen.grass?.risk || 'Unknown'}
Tree: ${weather.pollen.tree?.risk || 'Unknown'}
Weed: ${weather.pollen.weed?.risk || 'Unknown'}
Mold: ${weather.pollen.mold?.risk || 'Unknown'}
`;
    }

    // Add health profile information if available
    if (health) {
      prompt += `
HEALTH PROFILE:
Asthma: ${health.respiratoryConditions.asthma ? 'Yes' : 'No'}
COPD: ${health.respiratoryConditions.copd ? 'Yes' : 'No'}
Allergies: ${health.respiratoryConditions.allergies?.length > 0 ? health.respiratoryConditions.allergies.join(', ') : 'None'}
Other respiratory conditions: ${health.respiratoryConditions.other?.length > 0 ? health.respiratoryConditions.other.join(', ') : 'None'}
`;
    }

    prompt += `
Based on the weather conditions ${health ? 'and health profile' : ''} above, please provide:

1. A brief summary of the current conditions and their potential impact on respiratory health
2. An overall risk level assessment (Low/Moderate/High/Very High/Extreme)
3. A detailed healthRiskLevel object specifying risk levels for each condition (overall, asthma, COPD, allergies)
4. Personalized health advice and recommendations specific to these exact weather conditions
5. Specific precautions to take for optimal respiratory health in these conditions
6. Suggested activities that are safe or should be avoided given the current weather data
7. Emergency warnings if the air quality or weather conditions are dangerous

Format your response as JSON with the following structure:
{
  "summary": "Brief summary of conditions and their health impact",
  "riskLevel": "Low/Moderate/High/Very High/Extreme",
  "healthRiskLevel": {
    "overall": "Low/Moderate/High/Very High/Extreme",
    "asthma": "Low/Moderate/High/Very High/Extreme",
    "copd": "Low/Moderate/High/Very High/Extreme",
    "allergies": "Low/Moderate/High/Very High/Extreme"
  },
  "recommendations": [
    {
      "type": "General/Activity/Medication/Precaution/Emergency",
      "title": "Short title",
      "description": "Detailed advice",
      "priority": "Low/Medium/High/Critical"
    }
  ],
  "dailyActions": [
    {
      "title": "Action title",
      "description": "Action description"
    }
  ]
}

Use simple, plain language and explain any technical terms so that anyone, regardless of medical background, can easily understand. Please avoid complex terminology. `;
    return prompt;
  }

  /**
   * Call OpenAI API with the given prompt
   * @param {String} prompt - Prompt for OpenAI
   * @returns {Promise<String>} OpenAI response
   */
  async callOpenAI(prompt) {
    try {
      const client = new OpenAI({
          apiKey: config.OPENAI_API_KEY
      });

      const response = await client.responses.create({
        model: "gpt-4-turbo",
        temperature: 0.3,
        input: [
          {
            role: "system",
            content: "You are a friendly medical and weather expert. Provide health advice in simple, clear, everyday language that anyone can understand. Avoid jargon."
          },
          {
            role: "user",
            content: prompt
          }
        ]
      });

      // Return the response text
      // console.log('OpenAI response:', response);
      return response.output_text;
    } catch (error) {
      console.error('Error calling OpenAI API:', error.response?.data || error.message);
      throw error;
    }
  }

  /**
   * Parse the OpenAI response into a structured format
   * @param {String} response - OpenAI response
   * @returns {Object} Structured advice
   */
  parseOpenAIResponse(response) {
    try {
      // Strip Markdown code fences if present
      let clean = response.trim();
      // Remove ```json or ``` code fences
      clean = clean.replace(/^```[\s\S]*?\n/, '').replace(/```$/, '').trim();
      // Remove any trailing text after the last closing brace
      const lastBrace = clean.lastIndexOf('}');
      if (lastBrace !== -1) {
        clean = clean.slice(0, lastBrace + 1);
      }
      // Try to parse the JSON response
      const parsed = JSON.parse(clean);
      
      // Validate required fields
      if (!parsed.summary || !parsed.riskLevel || !Array.isArray(parsed.recommendations)) {
        throw new Error('Invalid response format');
      }
      
      console.log('Parsed OpenAI response:', parsed);
      return parsed;
    } catch (error) {
      console.error('Error parsing OpenAI response:', error);
      
      // If parsing fails, extract what we can using regex
      const summary = response.match(/summary["\s:]+([^\"]+)/i)?.[1] || 'Weather may impact respiratory health.';
      const riskLevel = response.match(/riskLevel["\s:]+([^\"]+)/i)?.[1] || 'Low';
      
      // Return a basic structured response
      return {
        summary,
        riskLevel,
        healthRiskLevel: {
          overall: riskLevel,
          asthma: riskLevel,
          copd: riskLevel,
          allergies: riskLevel
        },
        recommendations: [
          {
            type: 'General',
            title: 'Stay Informed',
            description: 'Monitor weather conditions and adjust activities accordingly.',
            priority: 'Medium'
          }
        ],
        dailyActions: [
          {
            title: 'Check Weather',
            description: 'Regularly check weather updates throughout the day.'
          }
        ]
      };
    }
  }

  /**
   * Save health recommendation to database
   * @param {String} userId - User ID
   * @param {Object} weatherData - Weather data
   * @param {Object} advice - Structured advice
   * @returns {Promise<Object>} Saved recommendation
   */
  async saveHealthRecommendation(userId, weatherData, advice) {
    try {
      // Create health risk level object
      const healthRiskLevel = {
        overall: advice.riskLevel || "Low",
        asthma: advice.riskLevel?.asthma || "Low",
        copd: advice.riskLevel?.copd || "Low",
        allergies: advice.riskLevel?.allergies || "Low"
      };

      // Create recommendations array
      const recommendations = advice.recommendations.map(rec => ({
        type: rec.type,
        title: rec.title,
        description: rec.description,
        priority: rec.priority
      }));

      // Create daily actions array
      const dailyActions = advice.dailyActions.map(action => ({
        type: 'action',
        title: action.title,
        description: action.description,
        completed: false
      }));

      // Create weather conditions object based on WeatherAPI format
      const weatherConditions = {
        temp_c: weatherData.current?.temp_c,
        feelslike_c: weatherData.current?.feelslike_c,
        humidity: weatherData.current?.humidity,
        pressure_mb: weatherData.current?.pressure_mb,
        wind_kph: weatherData.current?.wind_kph,
        wind_dir: weatherData.current?.wind_dir,
        precip_mm: weatherData.current?.precip_mm,
        uv: weatherData.current?.uv,
        condition: {
          text: weatherData.current?.condition?.text,
          code: weatherData.current?.condition?.code
        },
        air_quality: {
          'us-epa-index': weatherData.current?.air_quality?.['us-epa-index'],
          'gb-defra-index': weatherData.current?.air_quality?.['gb-defra-index'],
          pm2_5: weatherData.current?.air_quality?.pm2_5,
          pm10: weatherData.current?.air_quality?.pm10,
          o3: weatherData.current?.air_quality?.o3,
          no2: weatherData.current?.air_quality?.no2,
          so2: weatherData.current?.air_quality?.so2,
          co: weatherData.current?.air_quality?.co,
          mainPollutant: this.getMainPollutant(weatherData.current?.air_quality)
        },
        pollenLevels: {
          grass: weatherData.pollen?.grass?.level || 0,
          tree: weatherData.pollen?.tree?.level || 0,
          weed: weatherData.pollen?.weed?.level || 0,
          mold: weatherData.pollen?.mold?.level || 0
        }
      };

      // Create and save the recommendation
      const healthRecommendation = new HealthRecommendation({
        user: userId,
        date: new Date(),
        weatherConditions,
        healthRiskLevel,
        recommendations,
        dailyActions,
        notes: advice.summary,
        acknowledged: false
      });

      await healthRecommendation.save();
      return healthRecommendation;
    } catch (error) {
      console.error('Error saving health recommendation:', error);
      throw error;
    }
  }

  /**
   * Get fallback recommendations if AI fails
   * @param {Object} weatherData - Weather data
   * @param {Object} healthProfile - User's health profile
   * @returns {Object} Fallback recommendations
   */
  getFallbackRecommendations(weatherData, healthProfile) {
    // Determine risk level based on AQI
    let riskLevel = 'Low';
    if (weatherData.airQuality) {
      const aqi = weatherData.airQuality.aqi;
      if (aqi > 300) riskLevel = 'Extreme';
      else if (aqi > 200) riskLevel = 'Very High';
      else if (aqi > 150) riskLevel = 'High';
      else if (aqi > 100) riskLevel = 'Moderate';
    }

    // Default recommendations
    const recommendations = [
      {
        type: 'General',
        title: 'Stay Informed',
        description: 'Monitor air quality and weather conditions regularly.',
        priority: 'Medium'
      }
    ];

    // Add health-specific recommendations
    if (healthProfile?.respiratoryConditions?.asthma) {
      recommendations.push({
        type: 'Medication',
        title: 'Keep Inhaler Accessible',
        description: 'Ensure your rescue inhaler is easily accessible at all times.',
        priority: 'High'
      });
    }

    if (healthProfile?.respiratoryConditions?.allergies?.length > 0) {
      recommendations.push({
        type: 'Precaution',
        title: 'Allergy Management',
        description: 'Take your allergy medication as prescribed, especially if pollen counts are high.',
        priority: 'Medium'
      });
    }

    // Add AQI-based recommendations
    if (weatherData.airQuality && weatherData.airQuality.aqi > 150) {
      recommendations.push({
        type: 'Precaution',
        title: 'Limit Outdoor Activities',
        description: 'Air quality is poor. Consider staying indoors with windows closed.',
        priority: 'High'
      });
    }

    return {
      summary: `Weather conditions may impact respiratory health. Current air quality index: ${weatherData.airQuality?.aqi || 'Unknown'}.`,
      riskLevel,
      recommendations,
      dailyActions: [
        {
          title: 'Monitor Symptoms',
          description: 'Pay attention to any respiratory symptoms and take appropriate action.'
        },
        {
          title: 'Check Weather Updates',
          description: 'Check for weather and air quality updates throughout the day.'
        }
      ]
    };
  }

  /**
   * Generate a weekly health forecast based on weather forecast
   * @param {String} userId - User ID
   * @param {Object} weatherData - Weather data with forecast
   * @returns {Promise<Array>} Weekly health forecast
   */
  async generateWeeklyForecast(userId, weatherData) {
    try {
      // Get user's health profile
      const healthProfile = await HealthProfile.findOne({ user: userId });
      
      // If no forecast data, return empty array
      if (!weatherData.forecast || !Array.isArray(weatherData.forecast)) {
        return [];
      }
      
      // Process each forecast day
      const weeklyForecast = await Promise.all(weatherData.forecast.map(async (day) => {
        // Create a simplified weather object for the day
        const dayWeather = {
          location: weatherData.location,
          current: {
            temperature: day.temperature.max,
            feelsLike: day.temperature.max,
            humidity: day.humidity,
            pressure: day.pressure,
            windSpeed: day.windSpeed,
            description: day.description,
            uvIndex: day.uvIndex
          },
          airQuality: day.airQuality || {},
          pollen: {
            overall: { risk: day.pollen?.overall || 'Low' }
          }
        };
        
        // Generate a simpler advice for the forecast day
        const simplifiedPrompt = `
          For ${new Date(day.date).toLocaleDateString()} with temperature ${day.temperature.min}-${day.temperature.max}°C, 
          humidity ${day.humidity}%, and AQI of ${day.airQuality?.aqi || 'unknown'}, 
          provide a one-line health risk assessment for a person with 
          ${healthProfile ? 
            `${healthProfile.respiratoryConditions.asthma ? 'asthma, ' : ''}
             ${healthProfile.respiratoryConditions.copd ? 'COPD, ' : ''}
             ${healthProfile.respiratoryConditions.allergies?.length > 0 ? 'allergies to ' + healthProfile.respiratoryConditions.allergies.join(', ') : ''}` 
            : 'general respiratory concerns'
          }.
          Return only a JSON object with fields: riskLevel (Low/Moderate/High/Very High/Extreme) and summary (brief text).
        `;
        
        try {
          // Use a simpler API call for forecast days to save tokens
          const response = await this.callOpenAI(simplifiedPrompt);
          const parsed = JSON.parse(response);
          
          return {
            date: day.date,
            riskLevel: parsed.riskLevel || 'Moderate',
            summary: parsed.summary || 'Monitor conditions and adjust activities as needed.',
            temperature: day.temperature,
            humidity: day.humidity,
            description: day.description,
            airQuality: day.airQuality?.aqi || 'Unknown'
          };
        } catch (error) {
          // Fallback if API call fails
          return {
            date: day.date,
            riskLevel: this.determineRiskLevel(day, healthProfile),
            summary: 'Weather conditions may affect respiratory health. Stay prepared.',
            temperature: day.temperature,
            humidity: day.humidity,
            description: day.description,
            airQuality: day.airQuality?.aqi || 'Unknown'
          };
        }
      }));
      
      return weeklyForecast;
    } catch (error) {
      console.error('Error generating weekly forecast:', error);
      
      // Return a basic forecast if something fails
      return weatherData.forecast?.map(day => ({
        date: day.date,
        riskLevel: 'Moderate',
        summary: 'Weather conditions may affect respiratory health. Stay prepared.',
        temperature: day.temperature,
        humidity: day.humidity,
        description: day.description,
        airQuality: day.airQuality?.aqi || 'Unknown'
      })) || [];
    }
  }

  /**
   * Determine risk level based on weather conditions and health profile
   * @param {Object} dayForecast - Forecast for the day
   * @param {Object} healthProfile - User's health profile
   * @returns {String} Risk level
   */
  determineRiskLevel(dayForecast, healthProfile) {
    // Start with a base risk level
    let riskScore = 0;
    
    // Add points for poor air quality using EPA index
    if (dayForecast.air_quality && dayForecast.air_quality['us-epa-index']) {
      const epaIndex = dayForecast.air_quality['us-epa-index'];
      if (epaIndex >= 6) riskScore += 4;      // Hazardous
      else if (epaIndex >= 5) riskScore += 3; // Very Unhealthy
      else if (epaIndex >= 4) riskScore += 2; // Unhealthy
      else if (epaIndex >= 3) riskScore += 1; // Unhealthy for Sensitive Groups
    }
    
    // Add points for high humidity
    if (dayForecast.humidity > 80) riskScore += 1;
    
    // Add points for extreme temperatures
    if (dayForecast.temp_c > 35 || dayForecast.temp_c < 0) riskScore += 1;
    
    // Add points for high UV index
    if (dayForecast.uv > 10) riskScore += 2;
    else if (dayForecast.uv > 7) riskScore += 1;
    
    // Add points for precipitation (which can affect pollen)
    if (dayForecast.precip_mm > 10) riskScore -= 1; // Heavy rain can reduce pollen
    
    // Add points for health conditions
    if (healthProfile) {
      if (healthProfile.respiratoryConditions.asthma) riskScore += 1;
      if (healthProfile.respiratoryConditions.copd) riskScore += 1;
      if (healthProfile.respiratoryConditions.allergies?.length > 0) riskScore += 1;
    }
    
    // Convert score to risk level
    if (riskScore >= 6) return 'Extreme';
    if (riskScore >= 4) return 'Very High';
    if (riskScore >= 3) return 'High';
    if (riskScore >= 1) return 'Moderate';
    return 'Low';
  }
}

const openAIService = new OpenAIService();
export default openAIService;
