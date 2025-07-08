import { Axios } from "./axios";

interface WeatherData {
  current?: {
    temp_c?: number;
    condition?: {
      text?: string;
    };
    feelslike_c?: number;
    humidity?: number;
    cloud?: number;
    wind_kph?: number;
    vis_km?: number;
    pressure_mb?: number;
    uv?: number;
    last_updated?: string;
  };
  location?: {
    name?: string;
    region?: string;
    country?: string;
    lat?: number;
    lon?: number;
  };
}

interface WeatherEmailPayload {
  weatherData: WeatherData;
  location: {
    name: string;
    coordinates?: {
      latitude: number;
      longitude: number;
    };
    formattedAddress?: string;
    city?: string;
    state?: string;
    country?: string;
  };
}

interface ApiResponse<T> {
  status: number;
  data: T;
  message: string;
}

export const notificationService = {
  /**
   * Send weather report email
   * @param payload Weather data and location information
   * @returns Promise with API response
   */
  sendWeatherEmail: async (payload: WeatherEmailPayload): Promise<ApiResponse<{ emailSent: boolean }>> => {
    try {
      const response = await Axios.post("/notifications/weather-email", payload);
      return response.data;
    } catch (error: unknown) {
      const errorResponse = error as { response?: { data?: unknown } };
      throw errorResponse.response?.data || error;
    }
  },
};
