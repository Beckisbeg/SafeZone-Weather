import asyncHandler from '../utils/asyncHandler.js';
import healthProfileService from '../services/healthProfileService.js';
import ApiResponse from '../utils/ApiResponse.js';
import ApiError from '../utils/ApiError.js';

/**
 * @desc    Get user's health profile
 * @route   GET /api/health-profile
 * @access  Private
 */
export const getHealthProfile = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  
  const healthProfile = await healthProfileService.getHealthProfile(userId);
  
  return ApiResponse.success(
    res,
    healthProfile,
    'Health profile retrieved successfully',
    200
  );
});

/**
 * @desc    Create or update health profile
 * @route   POST /api/health-profile
 * @access  Private
 */
export const createOrUpdateHealthProfile = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const profileData = req.body;
  
  const healthProfile = await healthProfileService.createOrUpdateHealthProfile(userId, profileData);
  
  return ApiResponse.success(
    res,
    healthProfile,
    'Health profile updated successfully',
    200
  );
});




/**
 * @desc    Add emergency contact
 * @route   POST /api/health-profile/emergency-contacts
 * @access  Private
 */
export const addEmergencyContact = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const contactData = req.body;
  
  // Validate required fields
  if (!contactData.name || !contactData.phone) {
    throw new ApiError(400, 'Name and phone are required');
  }
  
  const healthProfile = await healthProfileService.addEmergencyContact(userId, contactData);
  
  return res.status(201).json(
    new ApiResponse(201, healthProfile, 'Emergency contact added successfully')
  );
});

/**
 * @desc    Update emergency contact
 * @route   PUT /api/health-profile/emergency-contacts/:id
 * @access  Private
 */
export const updateEmergencyContact = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { id } = req.params;
  const contactData = req.body;
  
  const healthProfile = await healthProfileService.updateEmergencyContact(
    userId, 
    id, 
    contactData
  );
  
  return res.status(200).json(
    new ApiResponse(200, healthProfile, 'Emergency contact updated successfully')
  );
});

/**
 * @desc    Delete emergency contact
 * @route   DELETE /api/health-profile/emergency-contacts/:id
 * @access  Private
 */
export const deleteEmergencyContact = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { id } = req.params;
  
  const healthProfile = await healthProfileService.deleteEmergencyContact(userId, id);
  
  return res.status(200).json(
    new ApiResponse(200, healthProfile, 'Emergency contact deleted successfully')
  );
});



export default {
  getHealthProfile,
  createOrUpdateHealthProfile,
  addEmergencyContact,
  updateEmergencyContact,
  deleteEmergencyContact,
};
