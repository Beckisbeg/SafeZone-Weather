import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { LocationData, UserData, WeatherData } from "./types";

interface AuthUserStore {
  userData: null | UserData;
  setUserData: (userData: UserData | null) => void;
}

interface WeatherStore {
  weatherCondition: WeatherData | null;
  setWeatherCondition: (weatherData: WeatherData | null) => void;
}

interface LocationStore {
  location: LocationData | null;
  setLocation: (location: LocationData | null) => void;
}

export const useAuthStore = create<AuthUserStore>()(
  persist(
    (set) => ({
      userData: null,
      setUserData: (userData) => set({ userData }),
    }),
    {
      name: "user data",
    }
  )
);

export const useWeatherStore = create<WeatherStore>()(
  persist(
    (set) => ({
      weatherCondition: null,
      setWeatherCondition: (weatherCondition) => set({ weatherCondition }),
    }),
    {
      name: "weather data",
    }
  )
);

export const useLocationStore = create<LocationStore>()(
  persist(
    (set) => ({
      location: null,
      setLocation: (location) => set({ location }),
    }),
    {
      name: "location data",
    }
  )
);
