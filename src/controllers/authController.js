import authService from '../services/authService.js';
import asyncHandler from '../utils/asyncHandler.js';
import ApiResponse from '../utils/ApiResponse.js';

class AuthController {
  /**
   * @desc    Register a new user
   * @route   POST /api/auth/register
   * @access  Public
   */
  register = asyncHandler(async (req, res) => {
    const { name, email, password } = req.body;
    
    // Validate required fields
    if (!name || !email || !password) {
      return ApiResponse.error(res, 'Please provide all required fields', 400);
    }
    
    // Register user
    const result = await authService.register(req.body);
    
    // Return both access token and refresh token in the response payload
    return ApiResponse.success(
      res,
      {
        user: result.user,
        accessToken: result.accessToken,
        refreshToken: result.refreshToken
      },
      'User registered successfully',
      201
    );
  });
  
  /**
   * @desc    Login user
   * @route   POST /api/auth/login
   * @access  Public
   */
  login = asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    
    // Validate required fields
    if (!email || !password) {
      return ApiResponse.error(res, 'Please provide email and password', 400);
    }
    
    // Login user
    const result = await authService.login(email, password);
    
    // Return both access token and refresh token in the response payload
    return ApiResponse.success(
      res,
      {
        user: result.user,
        accessToken: result.accessToken,
        refreshToken: result.refreshToken
      },
      'User logged in successfully',
      200
    );
  });
  
  /**
   * @desc    Refresh access token
   * @route   POST /api/auth/refresh-token
   * @access  Public
   */
  refreshToken = asyncHandler(async (req, res) => {
    // Get refresh token from request body
    const { refreshToken } = req.body;
    
    if (!refreshToken) {
      return ApiResponse.error(res, 'Refresh token not provided', 400);
    }
    
    // Refresh token
    const result = await authService.refreshToken(refreshToken);
    
    // Return both new access token and refresh token in the response payload
    return ApiResponse.success(
      res,
      {
        accessToken: result.accessToken,
        refreshToken: result.refreshToken
      },
      'Token refreshed successfully',
      200
    );
  });
  
  /**
   * @desc    Logout user
   * @route   POST /api/auth/logout
   * @access  Private
   */
  logout = asyncHandler(async (req, res) => {
    // Logout user
    await authService.logout(req.user.id);
    
    return ApiResponse.success(
      res,
      null,
      'User logged out successfully',
      200
    );
  });
  
  /**
   * @desc    Get current user
   * @route   GET /api/auth/me
   * @access  Private
   */
  getMe = asyncHandler(async (req, res) => {
    const user = await authService.getCurrentUser(req.user.id);
    
    return ApiResponse.success(
      res,
      { user },
      'User data retrieved successfully',
      200
    );
  });
  
  
}

export default new AuthController();
