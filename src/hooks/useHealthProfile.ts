import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Axios } from "../services/axios";
import type { AxiosResponse } from "axios";

// Define the types
interface RespiratoryCondition {
  asthma: boolean;
  copd: boolean;
  allergies: string[];
  other: string[];
}

interface EmergencyContact {
  name: string;
  relationship: string;
  phone: string;
  email: string;
  isEmergencyContact: boolean;
}

interface MedicalInfo {
  respiratoryConditions: RespiratoryCondition;
  emergencyContacts: EmergencyContact[];
}

export function useAddHealthProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (body: MedicalInfo) => {
      return await Axios.post("/api/health-profile", body);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["health-profile"] });
    },
  });
}

export function useGetHealthProfile(enabled: boolean) {
  return useQuery({
    queryKey: ["health-profile"],
    queryFn: async (): Promise<MedicalInfo> => {
      const res: AxiosResponse<MedicalInfo> = await Axios.get(
        "/api/health-profile"
      );
      return res.data;
    },
    retry: 1,
    gcTime: 900000,
    staleTime: 300000,
    enabled,
    refetchOnWindowFocus: false,
  });
}
