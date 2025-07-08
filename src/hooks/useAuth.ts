import { useMutation, useQuery } from "@tanstack/react-query";
import type { User } from "../services/userSchema";
import type { AxiosResponse, AxiosError } from "axios";
import { keys } from "../util/keys";
import { Axios } from "../services/axios";
import { useState, useCallback, useEffect, useLayoutEffect } from "react";

function useAuth() {
  const [accessToken, setAccessToken] = useState<string | null>(() => {
    return localStorage.getItem("accessToken");
  });
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [refreshPromise, setRefreshPromise] = useState<Promise<{ accessToken: string }> | null>(null);
  
  const clearTokens = useCallback(() => {
    setAccessToken(null);
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    setIsRefreshing(false);
    setRefreshPromise(null);
  }, []);

  const refreshAccessToken = useCallback(async () => {
    // If already refreshing, return the existing promise
    if (isRefreshing && refreshPromise) {
      console.log("Token refresh already in progress, waiting...");
      return refreshPromise;
    }

    console.log("refreshAccessToken called");
    const refreshToken = localStorage.getItem("refreshToken");
    if (!refreshToken) {
      console.log("No refresh token found, clearing tokens");
      clearTokens();
      throw new Error("No refresh token available");
    }

    // Set refreshing state and create promise
    setIsRefreshing(true);
    const promise = (async () => {
      try {
        console.log("Making refresh token request...");
        const response = await Axios.post("/api/auth/refresh-token", {
          refreshToken
        });
        
        const { accessToken: newAccessToken, refreshToken: newRefreshToken } = response.data.data;
        localStorage.setItem("accessToken", newAccessToken);
        localStorage.setItem("refreshToken", newRefreshToken);
        setAccessToken(newAccessToken);
        console.log("Token refresh successful");
        return { accessToken: newAccessToken };
      } catch (error) {
        console.log("Token refresh failed:", error);
        clearTokens();
        throw error;
      } finally {
        setIsRefreshing(false);
        setRefreshPromise(null);
      }
    })();

    setRefreshPromise(promise);
    return promise;
  }, [clearTokens, isRefreshing, refreshPromise]);

  // Try to refresh token on initial load if no access token exists but refresh token does
  useEffect(() => {
    const initializeAuth = async () => {
      const storedAccessToken = localStorage.getItem("accessToken");
      const storedRefreshToken = localStorage.getItem("refreshToken");
      
      console.log("Auth initialization:", { 
        storedAccessToken: !!storedAccessToken, 
        storedRefreshToken: !!storedRefreshToken,
        currentAccessToken: !!accessToken 
      });
      
      // Only try to refresh if we don't have an access token but do have a refresh token
      if (!storedAccessToken && storedRefreshToken) {
        console.log("Attempting to refresh token on initialization...");
        try {
          await refreshAccessToken();
          console.log("Token refresh successful on initialization");
        } catch (error) {
          console.log("Failed to refresh token on init:", error);
          // Clear tokens if refresh fails
          clearTokens();
        }
      } else if (storedAccessToken) {
        console.log("Access token already exists, skipping refresh");
      } else {
        console.log("No tokens available");
      }
    };
    initializeAuth();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Only run once on mount

  useLayoutEffect(() => {
    // Set up request interceptor for Authorization header
    const requestInterceptor = Axios.interceptors.request.use((config) => {
      if (accessToken) {
        config.headers.Authorization = `Bearer ${accessToken}`;
      }
      return config;
    });

    // Set up response interceptor for token refresh
    const responseInterceptor = Axios.interceptors.response.use(
      (response) => response,
      async (error) => {
        console.log("Response interceptor triggered:", { 
          status: error.response?.status, 
          hasAccessToken: !!accessToken,
          isRefreshing 
        });
        
        // Only attempt refresh for 401 errors when we have an access token and aren't already refreshing
        if (error.response?.status === 401 && accessToken && !isRefreshing) {
          console.log("401 error with access token, attempting refresh...");
          try {
            const newTokens = await refreshAccessToken();
            // Retry the original request with new token
            const config = error.config;
            config.headers.Authorization = `Bearer ${newTokens.accessToken}`;
            console.log("Retrying original request with new token");
            return Axios(config);
          } catch (refreshError) {
            console.log("Refresh failed in interceptor:", refreshError);
            // Don't clear tokens here - let the refresh function handle it
            return Promise.reject(refreshError);
          }
        }
        
        // If we're already refreshing, reject without retrying to avoid loops
        if (error.response?.status === 401 && isRefreshing) {
          console.log("401 error while refresh in progress, rejecting");
        }
        
        return Promise.reject(error);
      }
    );

    // Cleanup interceptors
    return () => {
      Axios.interceptors.request.eject(requestInterceptor);
      Axios.interceptors.response.eject(responseInterceptor);
    };
  }, [accessToken, refreshAccessToken, clearTokens, isRefreshing]);

  function useGetAuthUser(enabled: boolean) {
    return useQuery({
      queryKey: [keys.GET_USER.key],
      queryFn: async (): Promise<User> => {
        const res: AxiosResponse<User> = await Axios.get(keys.GET_USER.url);
        return res.data;
      },
      retry: (failureCount, error) => {
        // Don't retry on 401 errors (authentication issues)
        const axiosError = error as AxiosError;
        if (axiosError.response?.status === 401) {
          return false;
        }
        // Retry up to 2 times for other errors
        return failureCount < 2;
      },
      gcTime: 900000,
      staleTime: 300000,
      enabled,
      refetchOnWindowFocus: false,
    });
  }

  function useGetAuthenticatedUser(): {
    isPending: boolean;
    authUser: User | undefined;
    isAuthenticated: boolean;
    error: Error | null;
  } {
    const userQuery = useGetAuthUser(!!accessToken && !isRefreshing);

    return {
      isPending: userQuery.isLoading || isRefreshing,
      authUser: userQuery.data,
      isAuthenticated: !!accessToken && userQuery.data !== undefined,
      error: userQuery.error as Error | null,
    };
  }

  function setTokens(accessToken: string, refreshToken?: string) {
    localStorage.setItem("accessToken", accessToken);
    setAccessToken(accessToken);
    if (refreshToken) {
      localStorage.setItem("refreshToken", refreshToken);
    }
  }

  const logout = useCallback(async () => {
    try {
      await Axios.post("/api/auth/logout");
    } catch (error) {
      console.error("Error during logout:", error);
    } finally {
      clearTokens();
    }
  }, [clearTokens]);

  function useLogin() {
    return useMutation({
      mutationFn: async (body: { email: string; password: string }) => {
        return await Axios.post("/api/auth/login", body);
      },
    });
  }

  function useRegister() {
    return useMutation({
      mutationFn: async (body: {
        name: string;
        email: string;
        password: string;
        location: Record<string, unknown>;
      }) => {
        return await Axios.post("/api/auth/register", body);
      },
    });
  }

  return {
    useLogin,
    useRegister,
    useGetAuthenticatedUser,
    setTokens,
    clearTokens,
    accessToken,
    logout,
  };
}

export default useAuth;
