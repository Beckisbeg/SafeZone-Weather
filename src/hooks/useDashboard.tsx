import { useQuery } from "@tanstack/react-query";
import { Axios } from "../services/axios";
import type { AxiosResponse } from "axios";

export function useGetDashboardData(enabled: boolean) {
  return useQuery({
    queryKey: ["dashboard"],
    queryFn: async (): Promise<any> => {
      const res: AxiosResponse<any> = await Axios.get("/api/dashboard");
      return res.data;
    },
    retry: 1,
    gcTime: 900000,
    staleTime: 300000,
    enabled,
    refetchOnWindowFocus: false,
  });
}
