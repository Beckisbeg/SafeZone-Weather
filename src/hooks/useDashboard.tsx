import { useQuery } from "@tanstack/react-query";
import { Axios } from "../services/axios";
import type { AxiosResponse, AxiosError } from "axios";

interface DashboardData {
  success: boolean;
  statusCode: number;
  data: {
    currentWeather?: {
      location?: {
        name: string;
        region: string;
        country: string;
        lat: number;
        lon: number;
      };
      current?: {
        temp_c: number;
        humidity: number;
        cloud: number;
        feelslike_c: number;
        last_updated: string;
        condition?: {
          text: string;
        };
      };
      // Legacy format support
      temperature?: number;
      humidity?: number;
      cloud?: number;
      feelslike_c?: number;
      last_updated?: string;
      condition?: {
        text: string;
      };
    };
    healthProfile?: Record<string, unknown>;
    recentHealthRecommendations?: Array<{
      _id: string;
      user: string;
      recommendations: Array<{
        title: string;
        description: string;
        type: string;
        priority?: string;
        createdAt?: string;
        _id: string;
      }>;
      healthRiskLevel?: {
        overall: string;
        asthma: string;
        copd: string;
        allergies: string;
      };
      notes?: string;
      date?: string;
      createdAt: string;
      updatedAt: string;
    }>;
    recentSearches?: Array<{
      id: string;
      location: {
        city: string;
        state: string;
        country: string;
        coordinates?: [number, number];
        formattedAddress?: string;
        postalCode?: string;
      };
      searchType: string;
      date: string;
    }>;
    notifications?: Array<Record<string, unknown>>;
  };
  message?: string;
  timestamp: string;
}

export function useGetDashboardData(enabled: boolean) {
  return useQuery({
    queryKey: ["dashboard"],
    queryFn: async (): Promise<DashboardData> => {
      const res: AxiosResponse<DashboardData> = await Axios.get("/api/dashboard");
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
    gcTime: 300000, // 5 minutes
    staleTime: 60000, // 1 minute
    enabled,
    refetchOnWindowFocus: false, // Disable to prevent unnecessary refreshes
    refetchOnReconnect: true,
  });
}
