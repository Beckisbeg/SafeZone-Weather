import Notification from '../models/Notification.js';
import User from '../models/User.js';
import HealthProfile from '../models/HealthProfile.js';

/**
 * Service for handling notifications
 */
class NotificationService {
  /**
   * Create a new notification
   * @param {Object} notificationData - Notification data
   * @returns {Promise<Object>} Created notification
   */
  async createNotification(notificationData) {
    try {
      const notification = new Notification(notificationData);
      await notification.save();
      return notification;
    } catch (error) {
      console.error('Error creating notification:', error);
      throw error;
    }
  }

  /**
   * Create a weather alert notification
   * @param {String} userId - User ID
   * @param {Object} weatherData - Weather data
   * @param {Object} healthProfile - User's health profile
   * @returns {Promise<Object>} Created notification
   */
  async createWeatherAlert(userId, weatherData, healthProfile) {
    try {
      // Determine if an alert is needed based on weather and health conditions
      const alertInfo = this.determineAlertInfo(weatherData, healthProfile);
      
      if (!alertInfo) {
        return null; // No alert needed
      }
      
      const notification = {
        user: userId,
        type: 'Alert',
        title: alertInfo.title,
        message: alertInfo.message,
        priority: alertInfo.priority,
        metadata: {
          weatherConditions: {
            temperature: weatherData.current.temperature,
            humidity: weatherData.current.humidity,
            aqi: weatherData.airQuality?.aqi || 0,
            description: weatherData.current.description
          },
          location: {
            city: weatherData.location.city,
            state: weatherData.location.state,
            country: weatherData.location.country
          }
        }
      };
      
      return await this.createNotification(notification);
    } catch (error) {
      console.error('Error creating weather alert:', error);
      throw error;
    }
  }

  /**
   * Create a medication reminder notification
   * @param {String} userId - User ID
   * @param {Object} medicationInfo - Medication information
   * @returns {Promise<Object>} Created notification
   */
  async createMedicationReminder(userId, medicationInfo) {
    try {
      const notification = {
        user: userId,
        type: 'Reminder',
        title: `Medication Reminder: ${medicationInfo.name}`,
        message: `Time to take ${medicationInfo.dosage} of ${medicationInfo.name}`,
        priority: 'Medium',
        actions: [
          {
            type: 'button',
            label: 'Mark as Taken',
            url: `/api/health-profile/medication/${medicationInfo._id}/taken`
          },
          {
            type: 'button',
            label: 'Skip',
            url: `/api/health-profile/medication/${medicationInfo._id}/skip`
          }
        ],
        metadata: {
          medicationId: medicationInfo._id,
          dosage: medicationInfo.dosage,
          frequency: medicationInfo.frequency
        }
      };
      
      return await this.createNotification(notification);
    } catch (error) {
      console.error('Error creating medication reminder:', error);
      throw error;
    }
  }

  /**
   * Get notifications for a user
   * @param {String} userId - User ID
   * @param {Object} options - Query options
   * @returns {Promise<Array>} List of notifications
   */
  async getUserNotifications(userId, options = {}) {
    try {
      const { limit = 10, onlyUnread = false, skip = 0 } = options;
      
      const query = { user: userId };
      if (onlyUnread) {
        query.read = false;
      }
      
      const notifications = await Notification.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);
      
      return notifications;
    } catch (error) {
      console.error('Error fetching user notifications:', error);
      throw error;
    }
  }

  /**
   * Mark a notification as read
   * @param {String} notificationId - Notification ID
   * @returns {Promise<Object>} Updated notification
   */
  async markAsRead(notificationId) {
    try {
      const notification = await Notification.findById(notificationId);
      if (!notification) {
        throw new Error('Notification not found');
      }
      
      notification.read = true;
      notification.readAt = new Date();
      await notification.save();
      
      return notification;
    } catch (error) {
      console.error('Error marking notification as read:', error);
      throw error;
    }
  }

  /**
   * Determine if an alert is needed based on weather and health conditions
   * @param {Object} weatherData - Weather data
   * @param {Object} healthProfile - User's health profile
   * @returns {Object|null} Alert information or null if no alert needed
   */
  determineAlertInfo(weatherData, healthProfile) {
    // If no health profile, use general alerts
    if (!healthProfile) {
      return this.getGeneralWeatherAlert(weatherData);
    }

    // Check for asthma-specific alerts
    if (healthProfile.respiratoryConditions.asthma) {
      const asthmaAlert = this.getAsthmaAlert(weatherData);
      if (asthmaAlert) return asthmaAlert;
    }

    // Check for COPD-specific alerts
    if (healthProfile.respiratoryConditions.copd) {
      const copdAlert = this.getCOPDAlert(weatherData);
      if (copdAlert) return copdAlert;
    }

    // Check for allergy-specific alerts
    if (healthProfile.respiratoryConditions.allergies && 
        healthProfile.respiratoryConditions.allergies.length > 0) {
      const allergyAlert = this.getAllergyAlert(weatherData, healthProfile.respiratoryConditions.allergies);
      if (allergyAlert) return allergyAlert;
    }

    // If no specific condition alerts, use general weather alerts
    return this.getGeneralWeatherAlert(weatherData);
  }

  /**
   * Get a general weather alert
   * @param {Object} weatherData - Weather data
   * @returns {Object|null} Alert information or null if no alert needed
   */
  getGeneralWeatherAlert(weatherData) {
    // Check AQI (Air Quality Index)
    if (weatherData.airQuality && weatherData.airQuality.aqi > 150) {
      return {
        title: 'Poor Air Quality Alert',
        message: 'Air quality is unhealthy today. Consider limiting outdoor activities.',
        priority: 'High'
      };
    }

    // Check extreme temperatures
    if (weatherData.current.temperature > 35) {
      return {
        title: 'Extreme Heat Alert',
        message: 'Extremely high temperatures today. Stay hydrated and avoid prolonged sun exposure.',
        priority: 'High'
      };
    }

    if (weatherData.current.temperature < 0) {
      return {
        title: 'Freezing Temperature Alert',
        message: 'Freezing temperatures may affect breathing. Cover your mouth and nose when outside.',
        priority: 'Medium'
      };
    }

    // Check high humidity
    if (weatherData.current.humidity > 80) {
      return {
        title: 'High Humidity Alert',
        message: 'High humidity can make breathing more difficult. Consider using air conditioning.',
        priority: 'Medium'
      };
    }

    // No alert needed
    return null;
  }

  /**
   * Get an asthma-specific alert
   * @param {Object} weatherData - Weather data
   * @returns {Object|null} Alert information or null if no alert needed
   */
  getAsthmaAlert(weatherData) {
    // Check AQI for asthma sufferers (lower threshold)
    if (weatherData.airQuality && weatherData.airQuality.aqi > 100) {
      return {
        title: 'Asthma Risk: Poor Air Quality',
        message: 'Current air quality may trigger asthma symptoms. Keep your inhaler accessible and consider staying indoors.',
        priority: 'High'
      };
    }

    // Check extreme weather conditions
    if (weatherData.current.temperature < 5) {
      return {
        title: 'Asthma Risk: Cold Air',
        message: 'Cold air can trigger asthma. Cover your mouth and nose with a scarf when outdoors.',
        priority: 'Medium'
      };
    }

    // Check high humidity
    if (weatherData.current.humidity > 70) {
      return {
        title: 'Asthma Risk: High Humidity',
        message: 'High humidity may trigger asthma symptoms. Use air conditioning to reduce indoor humidity.',
        priority: 'Medium'
      };
    }

    // Check pollen levels for those with allergic asthma
    if (weatherData.pollen) {
      const highPollenTypes = [];
      
      if (weatherData.pollen.grass && weatherData.pollen.grass.risk === 'High') {
        highPollenTypes.push('grass');
      }
      if (weatherData.pollen.tree && weatherData.pollen.tree.risk === 'High') {
        highPollenTypes.push('tree');
      }
      if (weatherData.pollen.weed && weatherData.pollen.weed.risk === 'High') {
        highPollenTypes.push('weed');
      }
      if (weatherData.pollen.mold && weatherData.pollen.mold.risk === 'High') {
        highPollenTypes.push('mold');
      }
      
      if (highPollenTypes.length > 0) {
        return {
          title: 'Asthma Risk: High Pollen Levels',
          message: `High ${highPollenTypes.join(', ')} pollen levels detected. Consider taking preventive medication.`,
          priority: 'Medium'
        };
      }
    }

    // No specific asthma alert needed
    return null;
  }

  /**
   * Get a COPD-specific alert
   * @param {Object} weatherData - Weather data
   * @returns {Object|null} Alert information or null if no alert needed
   */
  getCOPDAlert(weatherData) {
    // COPD patients are especially sensitive to air quality
    if (weatherData.airQuality && weatherData.airQuality.aqi > 75) {
      return {
        title: 'COPD Risk: Poor Air Quality',
        message: 'Current air quality may aggravate COPD symptoms. Limit outdoor exposure and ensure you have your medications.',
        priority: 'High'
      };
    }

    // Extreme temperatures
    if (weatherData.current.temperature > 30 || weatherData.current.temperature < 5) {
      return {
        title: 'COPD Risk: Extreme Temperature',
        message: 'Current temperature may strain breathing. Stay in temperature-controlled environments when possible.',
        priority: 'High'
      };
    }

    // High humidity
    if (weatherData.current.humidity > 65) {
      return {
        title: 'COPD Risk: High Humidity',
        message: 'High humidity can worsen COPD symptoms. Use dehumidifiers indoors and limit outdoor activities.',
        priority: 'Medium'
      };
    }

    // No specific COPD alert needed
    return null;
  }

  /**
   * Get an allergy-specific alert
   * @param {Object} weatherData - Weather data
   * @param {Array} allergies - User's allergies
   * @returns {Object|null} Alert information or null if no alert needed
   */
  getAllergyAlert(weatherData, allergies) {
    if (!weatherData.pollen) {
      return null;
    }

    const allergyTriggers = [];
    
    // Check each pollen type against user's allergies
    if (weatherData.pollen.grass && weatherData.pollen.grass.risk === 'High' && 
        allergies.some(a => a.toLowerCase().includes('grass'))) {
      allergyTriggers.push('grass pollen');
    }
    
    if (weatherData.pollen.tree && weatherData.pollen.tree.risk === 'High' && 
        allergies.some(a => a.toLowerCase().includes('tree') || 
                      a.toLowerCase().includes('pollen'))) {
      allergyTriggers.push('tree pollen');
    }
    
    if (weatherData.pollen.weed && weatherData.pollen.weed.risk === 'High' && 
        allergies.some(a => a.toLowerCase().includes('weed') || 
                      a.toLowerCase().includes('ragweed'))) {
      allergyTriggers.push('weed pollen');
    }
    
    if (weatherData.pollen.mold && weatherData.pollen.mold.risk === 'High' && 
        allergies.some(a => a.toLowerCase().includes('mold') || 
                      a.toLowerCase().includes('fungus'))) {
      allergyTriggers.push('mold spores');
    }
    
    if (allergyTriggers.length > 0) {
      return {
        title: 'Allergy Alert',
        message: `High levels of ${allergyTriggers.join(', ')} detected. Consider taking allergy medication and limiting outdoor exposure.`,
        priority: 'Medium'
      };
    }

    // No specific allergy alert needed
    return null;
  }
}

const notificationService = new NotificationService();
export default notificationService;
