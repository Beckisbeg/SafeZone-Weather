import { useMutation, useQuery } from "@tanstack/react-query";
import type { User } from "../services/userSchema";
import type { AxiosResponse } from "axios";
import { keys } from "../util/keys";
import { Axios } from "../services/axios";
import { useState, useCallback, useEffect, useLayoutEffect } from "react";

function useAuth() {
  const [accessToken, setAccessToken] = useState<string | null>(() => {
    return localStorage.getItem("accessToken");
  });
  const clearTokens = useCallback(() => {
    setAccessToken(null);
    localStorage.removeItem("accessToken");
  }, [accessToken]);

  // Try to refresh token on initial load if no access token exists
  useEffect(() => {
    const initializeAuth = async () => {
      if (!accessToken) {
        try {
          await refreshAccessToken();
        } catch (error) {
          console.log("Failed to refresh token on init:", error);
        }
      }
    };
    initializeAuth();
  }, []);

  const refreshAccessToken = useCallback(async () => {
    try {
      const response = await Axios.post("/api/auth/refresh-token");
      const { accessToken: newAccessToken } = response.data;
      localStorage.setItem("accessToken", newAccessToken);
      setAccessToken(newAccessToken);
      return { accessToken: newAccessToken };
    } catch (error) {
      clearTokens();
      throw error;
    }
  }, [clearTokens]);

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
        if (error.response?.status === 401) {
          try {
            const newTokens = await refreshAccessToken();
            // Retry the original request
            const config = error.config;
            config.headers.Authorization = `Bearer ${newTokens.accessToken}`;
            return Axios(config);
          } catch (refreshError) {
            clearTokens();
            return Promise.reject(refreshError);
          }
        }
        return Promise.reject(error);
      }
    );

    // Cleanup interceptors
    return () => {
      Axios.interceptors.request.eject(requestInterceptor);
      Axios.interceptors.response.eject(responseInterceptor);
    };
  }, [accessToken, refreshAccessToken, clearTokens]);

  function useGetAuthUser(enabled: boolean) {
    return useQuery({
      queryKey: [keys.GET_USER.key],
      queryFn: async (): Promise<User> => {
        const res: AxiosResponse<User> = await Axios.get(keys.GET_USER.url);
        return res.data;
      },
      retry: 1,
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
    const userQuery = useGetAuthUser(!!accessToken);

    return {
      isPending: userQuery.isLoading,
      authUser: userQuery.data,
      isAuthenticated: !!accessToken && userQuery.data !== undefined,
      error: userQuery.error as Error | null,
    };
  }

  function setTokens(accessToken: string) {
    localStorage.setItem("accessToken", accessToken);
    setAccessToken(accessToken);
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
        location: any;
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
