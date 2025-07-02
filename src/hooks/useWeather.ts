import { QueryClient, useMutation } from "@tanstack/react-query";
import { Axios } from "../services/axios";

export function useCheckWeather() {
  const queryClient = new QueryClient();
  return useMutation({
    mutationFn: async (body: {
      latitude: number;
      longitude: number;
      locationName: string;
    }) => {
      return await Axios.post("/api/location/weather", body);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}
