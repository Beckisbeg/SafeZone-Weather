import HealthProfile from '../models/HealthProfile.js';
import ApiError from '../utils/ApiError.js';

/**
 * Get health profile for a user
 * @param {ObjectId} userId - The user ID
 * @returns {Promise<Object>} User's health profile
 */
export const getHealthProfile = async (userId) => {
  try {
    const healthProfile = await HealthProfile.findOne({ user: userId });
    
    if (!healthProfile) {
      throw new ApiError('Health profile not found', 404);
    }
    
    return healthProfile;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError('Error retrieving health profile', 500);
  }
};

/**
 * Create or update health profile
 * @param {ObjectId} userId - The user ID
 * @param {Object} profileData - Health profile data
 * @returns {Promise<Object>} Created or updated health profile
 */
export const createOrUpdateHealthProfile = async (userId, profileData) => {
  try {
    // Find existing profile or create new one
    let healthProfile = await HealthProfile.findOne({ user: userId });
    
    // Basic health profile structure
    const basicProfileData = {
      user: userId,
      respiratoryConditions: {
        asthma: profileData.respiratoryConditions?.asthma || false,
        copd: profileData.respiratoryConditions?.copd || false,
        allergies: profileData.respiratoryConditions?.allergies || [],
        other: profileData.respiratoryConditions?.other || []
      }
    };
    
    if (healthProfile) {
      // Update existing profile with only basic data
      healthProfile.respiratoryConditions = basicProfileData.respiratoryConditions;
      
      await healthProfile.save();
    } else {
      // Create new profile with only basic data
      healthProfile = await HealthProfile.create(basicProfileData);
    }
    
    return healthProfile;
  } catch (error) {
    throw new ApiError('Error creating or updating health profile', 500);
  }
};


/**
 * Add an emergency contact
 * @param {ObjectId} userId - The user ID
 * @param {Object} contactData - Emergency contact data
 * @returns {Promise<Object>} Updated health profile
 */
export const addEmergencyContact = async (userId, contactData) => {
  try {
    const healthProfile = await HealthProfile.findOne({ user: userId });
    
    if (!healthProfile) {
      throw new ApiError('Health profile not found', 404);
    }
    
    healthProfile.emergencyContacts.push(contactData);
    await healthProfile.save();
    
    return healthProfile;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError('Error adding emergency contact', 500);
  }
};

/**
 * Update an emergency contact
 * @param {ObjectId} userId - The user ID
 * @param {ObjectId} contactId - The emergency contact ID
 * @param {Object} contactData - Updated contact data
 * @returns {Promise<Object>} Updated health profile
 */
export const updateEmergencyContact = async (userId, contactId, contactData) => {
  try {
    const healthProfile = await HealthProfile.findOne({ user: userId });
    
    if (!healthProfile) {
      throw new ApiError('Health profile not found', 404);
    }
    
    const contact = healthProfile.emergencyContacts.id(contactId);
    if (!contact) {
      throw new ApiError('Emergency contact not found', 404);
    }
    
    // Update contact fields
    Object.keys(contactData).forEach(key => {
      contact[key] = contactData[key];
    });
    
    await healthProfile.save();
    return healthProfile;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError('Error updating emergency contact', 500);
  }
};

/**
 * Delete an emergency contact
 * @param {ObjectId} userId - The user ID
 * @param {ObjectId} contactId - The emergency contact ID
 * @returns {Promise<Object>} Updated health profile
 */
export const deleteEmergencyContact = async (userId, contactId) => {
  try {
    const healthProfile = await HealthProfile.findOne({ user: userId });
    
    if (!healthProfile) {
      throw new ApiError('Health profile not found', 404);
    }
    
    const contact = healthProfile.emergencyContacts.id(contactId);
    if (!contact) {
      throw new ApiError('Emergency contact not found', 404);
    }
    
    contact.remove();
    await healthProfile.save();
    
    return healthProfile;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError('Error deleting emergency contact', 500);
  }
};



export default {
  getHealthProfile,
  createOrUpdateHealthProfile,
  addEmergencyContact,
  updateEmergencyContact,
  deleteEmergencyContact,
};
