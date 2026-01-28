/**
 * =============================================================================
 * AUTHENTICATION SERVICE WITH JWT TOKEN MANAGEMENT
 * =============================================================================
 *
 * This service handles all authentication-related operations for the Django
 * REST Framework backend. It implements JWT (JSON Web Token) authentication
 * with automatic token refresh and request interceptors.
 *
 * KEY FEATURES:
 * 1. Automatic JWT token injection into all API requests
 * 2. Automatic token refresh when access token expires (401 error)
 * 3. Secure token storage in localStorage
 * 4. Request/Response interceptors for seamless authentication
 *
 * HOW JWT WORKS IN THIS APP:
 * -------------------------
 * 1. User logs in with username/password
 * 2. Django returns two tokens:
 *    - Access Token (short-lived, ~15-30 minutes)
 *    - Refresh Token (long-lived, ~7-30 days)
 * 3. Access token is sent with every API request in Authorization header
 * 4. When access token expires, refresh token is used to get a new access token
 * 5. If refresh token expires, user must log in again
 *
 * DJANGO REST FRAMEWORK ENDPOINTS:
 * --------------------------------
 * POST /api/auth/login/    - Login and get JWT tokens
 * POST /api/auth/refresh/  - Refresh access token using refresh token
 * POST /api/auth/logout/   - Logout (optional, blacklist tokens)
 *
 * =============================================================================
 */

import axios from "axios";

const API_BASE_URL = "http://localhost:8000";

/**
 * Axios instance with default configuration
 * All requests using this client will automatically:
 * - Use the base URL (http://localhost:8000)
 * - Include JWT token in Authorization header (via interceptor)
 * - Handle token refresh automatically (via response interceptor)
 */
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

/**
 * =============================================================================
 * REQUEST INTERCEPTOR - Automatic JWT Token Injection
 * =============================================================================
 *
 * This interceptor runs BEFORE every API request and automatically adds
 * the JWT access token to the Authorization header.
 *
 * HOW IT WORKS:
 * 1. Get the access token from localStorage
 * 2. If token exists, add it to the request header as: "Bearer <token>"
 * 3. Django backend validates this token for every protected endpoint
 *
 * USAGE IN OTHER FILES:
 * Instead of manually adding the token to each request, just use apiClient:
 *
 * Example:
 *   import apiClient from '@/services/authService'
 *
 *   // The token is automatically added!
 *   const response = await apiClient.get('/api/analysis/results/')
 *   const data = await apiClient.post('/api/chat/', formData)
 *
 * The Django backend will receive:
 *   Headers: {
 *     "Authorization": "Bearer eyJ0eXAiOiJKV1QiLCJhbGc...",
 *     ...
 *   }
 *
 * =============================================================================
 */
apiClient.interceptors.request.use(
  (config) => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("access_token");
      if (token) {
        // Add JWT token to Authorization header
        // Format: "Bearer <access_token>"
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

/**
 * =============================================================================
 * RESPONSE INTERCEPTOR - Automatic Token Refresh on 401 Errors
 * =============================================================================
 *
 * This interceptor runs AFTER every API response and handles token expiration
 * automatically without requiring user intervention.
 *
 * HOW IT WORKS:
 * 1. If API returns 401 (Unauthorized), it means the access token expired
 * 2. Automatically use the refresh token to get a new access token
 * 3. Retry the original request with the new access token
 * 4. If refresh token is also expired, redirect to login page
 *
 * TOKEN REFRESH FLOW:
 * -------------------
 * Original Request -> 401 Error (Token Expired)
 *                  -> Use Refresh Token
 *                  -> Get New Access Token
 *                  -> Retry Original Request
 *                  -> Success!
 *
 * DJANGO ENDPOINT FOR TOKEN REFRESH:
 * ----------------------------------
 * POST /api/auth/refresh/
 * Request Body: { "refresh": "<refresh_token>" }
 * Response: { "access": "<new_access_token>" }
 *
 * WHY THIS IS IMPORTANT:
 * ----------------------
 * - Access tokens are short-lived (15-30 mins) for security
 * - Users don't have to re-login every time the token expires
 * - Seamless experience - the app automatically handles token refresh
 * - Only when refresh token expires (~7-30 days) does user need to login
 *
 * =============================================================================
 */
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Check if error is 401 (Unauthorized) and we haven't tried refreshing yet
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true; // Prevent infinite loops

      try {
        if (typeof window === "undefined") {
          return Promise.reject(new Error("Cannot refresh token during SSR"));
        }

        // Get the refresh token from localStorage
        const refreshToken = localStorage.getItem("refresh_token");

        if (!refreshToken) {
          throw new Error("No refresh token available");
        }

        // Call Django's token refresh endpoint
        const response = await axios.post(`${API_BASE_URL}/api/auth/refresh/`, {
          refresh: refreshToken,
        });

        // Extract the new access token from response
        const { access } = response.data;

        // Save the new access token
        localStorage.setItem("access_token", access);

        // Update the failed request with new token
        originalRequest.headers.Authorization = `Bearer ${access}`;

        // Retry the original request with new token
        return apiClient(originalRequest);
      } catch (refreshError) {
        // Refresh token is also expired or invalid
        // Clear all tokens and redirect to login
        if (typeof window !== "undefined") {
          localStorage.removeItem("access_token");
          localStorage.removeItem("refresh_token");
          window.location.href = "/login";
        }
        return Promise.reject(refreshError);
      }
    }

    // For other errors, just reject as normal
    return Promise.reject(error);
  }
);

/**
 * =============================================================================
 * LOGIN FUNCTION - Authenticate User and Store JWT Tokens
 * =============================================================================
 *
 * Authenticates a user with username/password and stores JWT tokens.
 *
 * DJANGO ENDPOINT:
 * ---------------
 * POST /api/auth/login/
 *
 * Request Body:
 * {
 *   "username": "string",  // or email if Django accepts it
 *   "password": "string"
 * }
 *
 * Expected Response (200 OK):
 * {
 *   "access": "eyJ0eXAiOiJKV1QiLCJhbGc...",  // Access token (short-lived)
 *   "refresh": "eyJ0eXAiOiJKV1QiLCJhbGc...", // Refresh token (long-lived)
 *   "user": {
 *     "id": 1,
 *     "username": "demo",
 *     "email": "demo@kau.edu.sa",
 *     ...
 *   }
 * }
 *
 * Error Response (401 Unauthorized):
 * {
 *   "detail": "Invalid credentials"
 * }
 *
 * IMPLEMENTATION IN DJANGO (views.py):
 * ------------------------------------
 * from rest_framework_simplejwt.views import TokenObtainPairView
 *
 * # Django will automatically handle this with djangorestframework-simplejwt
 * # Just add to urls.py:
 * path('api/auth/login/', TokenObtainPairView.as_view(), name='token_obtain_pair')
 *
 * =============================================================================
 */
export const login = async (credentials: {
  username: string;
  password: string;
}) => {
  try {
    const response = await axios.post(
      `${API_BASE_URL}/api/auth/login/`,
      credentials
    );
    const { access, refresh } = response.data;

    // Store tokens securely
    if (typeof window !== "undefined") {
      localStorage.setItem("access_token", access);
      localStorage.setItem("refresh_token", refresh);
    }

    return { success: true, data: response.data };
  } catch (error: any) {
    return {
      success: false,
      error:
        error.response?.data?.detail ||
        "Login failed. Invalid username or password.",
    };
  }
};

/**
 * =============================================================================
 * LOGOUT FUNCTION - Clear Tokens and Redirect to Login
 * =============================================================================
 *
 * Logs out the user by:
 * 1. (Optional) Calling Django logout endpoint to blacklist tokens
 * 2. Clearing tokens from localStorage
 * 3. Redirecting to login page
 *
 * DJANGO ENDPOINT (OPTIONAL):
 * --------------------------
 * POST /api/auth/logout/
 *
 * Request Headers:
 * {
 *   "Authorization": "Bearer <access_token>"
 * }
 *
 * Request Body:
 * {
 *   "refresh": "<refresh_token>"  // Token to blacklist
 * }
 *
 * IMPLEMENTATION IN DJANGO (Optional - for token blacklisting):
 * ------------------------------------------------------------
 * from rest_framework_simplejwt.tokens import RefreshToken
 * from rest_framework.views import APIView
 * from rest_framework.response import Response
 *
 * class LogoutView(APIView):
 *     def post(self, request):
 *         try:
 *             refresh_token = request.data["refresh"]
 *             token = RefreshToken(refresh_token)
 *             token.blacklist()  # Requires token blacklist app
 *             return Response(status=status.HTTP_205_RESET_CONTENT)
 *         except Exception:
 *             return Response(status=status.HTTP_400_BAD_REQUEST)
 *
 * Note: Token blacklisting requires 'rest_framework_simplejwt.token_blacklist'
 * in INSTALLED_APPS and running migrations for it.
 *
 * =============================================================================
 */
export const logout = async () => {
  const refreshToken = localStorage.getItem("refresh_token");

  if (refreshToken) {
    try {
      await apiClient.post("/api/auth/logout/", {
        refresh: refreshToken,
      });
    } catch (error) {
      console.error("Error blacklisting token:", error);
    }
  }

  localStorage.removeItem("access_token");
  localStorage.removeItem("refresh_token");
  if (typeof window !== "undefined") {
    window.location.href = "/login";
  }
};

// Check if user is authenticated
export const isAuthenticated = () => {
  if (typeof window === "undefined") return false;
  return !!localStorage.getItem("access_token");
};

/**
 * =============================================================================
 * GET USER PROFILE - Fetch Current User's Information
 * =============================================================================
 *
 * Fetches the authenticated user's profile information from the backend.
 *
 * DJANGO ENDPOINT:
 * ---------------
 * GET /api/analysis/profile/
 *
 * Request Headers (automatically added by interceptor):
 * {
 *   "Authorization": "Bearer <access_token>"
 * }
 *
 * Response:
 * {
 *   "user_id": 1,
 *   "username": "john_doe",
 *   "email": "john@example.com",
 *   "first_name": "John",
 *   "last_name": "Doe",
 *   "date_joined": "2025-01-01T00:00:00Z"
 * }
 *
 * =============================================================================
 */
export const getUserProfile = async () => {
  try {
    const response = await apiClient.get("/api/analysis/profile/");
    return { success: true, data: response.data };
  } catch (error: any) {
    return {
      success: false,
      error: error.response?.data?.error || "Failed to fetch user profile.",
    };
  }
};

export default apiClient;
