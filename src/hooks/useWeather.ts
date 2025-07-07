import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Axios } from "../services/axios";

let lastRequestTime = 0;
const MIN_REQUEST_INTERVAL = 2000; // 2 seconds between requests

export function useCheckWeather() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (body: {
      latitude?: number;
      longitude?: number;
      locationName?: string;
    }) => {
      // Prevent rapid-fire requests
      const now = Date.now();
      const timeSinceLastRequest = now - lastRequestTime;
      
      if (timeSinceLastRequest < MIN_REQUEST_INTERVAL) {
        throw new Error('Please wait before making another request');
      }
      
      lastRequestTime = now;
      return await Axios.post("/api/location/weather", body);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}
