import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Axios } from "../services/axios";
import { toast } from "react-toastify";
import { keys } from "../util/keys";

export interface Recommendation {
  _id: string;
  type: string;
  title: string;
  description: string;
  priority: string;
  createdAt?: string;
}

export interface HealthRecommendation {
  _id: string;
  user: string;
  date: string;
  healthRiskLevel: {
    overall: string;
    asthma: string;
    copd: string;
    allergies: string;
  };
  recommendations: Recommendation[];
  dailyActions: Array<{
    title: string;
    description: string;
    completed: boolean;
  }>;
  notes: string;
  acknowledged: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface RecommendationsHistory {
  recommendations: HealthRecommendation[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    pages: number;
  };
}

export function useGetRecommendationsHistory(enabled: boolean, page: number = 1, limit: number = 10) {
  return useQuery({
    queryKey: [keys.GET_RECOMMENDATIONS_HISTORY.key, page, limit],
    queryFn: async () => {
      const response = await Axios.get(`/api/health-recommendations/history?page=${page}&limit=${limit}`);
      return response.data;
    },
    enabled,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useGenerateRecommendation() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (location: { name?: string; coordinates?: { latitude: number; longitude: number } }) => {
      const response = await Axios.post("/api/health-recommendations/generate", { location });
      return response.data;
    },
    onSuccess: () => {
      // Remove the toast from here since it's handled in the component
      // Invalidate and refetch recommendations history
      queryClient.invalidateQueries({ queryKey: [keys.GET_RECOMMENDATIONS_HISTORY.key] });
      // Also invalidate dashboard data as it shows recent recommendations
      queryClient.invalidateQueries({ queryKey: [keys.GET_DASHBOARD_DATA.key] });
    },
    onError: (error: unknown) => {
      const errorMessage = (error as { response?: { data?: { message?: string } } })?.response?.data?.message || "Failed to generate recommendation";
      toast.error(errorMessage);
    },
  });
}
