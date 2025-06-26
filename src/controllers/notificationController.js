import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/ApiResponse.js';
import ApiError from '../utils/ApiError.js';
import notificationService from '../services/notificationService.js';

/**
 * @desc    Get user's notifications
 * @route   GET /api/notifications
 * @access  Private
 */
const getUserNotifications = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { limit = 10, skip = 0, onlyUnread = false } = req.query;
  
  // Convert query parameters to appropriate types
  const options = {
    limit: parseInt(limit),
    skip: parseInt(skip),
    onlyUnread: onlyUnread === 'true'
  };
  
  // Get notifications
  const notifications = await notificationService.getUserNotifications(userId, options);
  
  res.status(200).json(
    new ApiResponse(200, notifications, 'Notifications retrieved successfully')
  );
});

/**
 * @desc    Mark notification as read
 * @route   PATCH /api/notifications/:id/read
 * @access  Private
 */
const markNotificationAsRead = asyncHandler(async (req, res) => {
  const { id } = req.params;
  
  // Mark notification as read
  const notification = await notificationService.markAsRead(id);
  
  res.status(200).json(
    new ApiResponse(200, notification, 'Notification marked as read')
  );
});

/**
 * @desc    Mark all notifications as read
 * @route   PATCH /api/notifications/read-all
 * @access  Private
 */
const markAllNotificationsAsRead = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  
  // Get all unread notifications
  const notifications = await notificationService.getUserNotifications(userId, { onlyUnread: true, limit: 100 });
  
  // Mark each notification as read
  const updatePromises = notifications.map(notification => 
    notificationService.markAsRead(notification._id)
  );
  
  await Promise.all(updatePromises);
  
  res.status(200).json(
    new ApiResponse(200, { count: notifications.length }, 'All notifications marked as read')
  );
});

export { getUserNotifications, markNotificationAsRead, markAllNotificationsAsRead };
