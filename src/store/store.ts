import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { UserData } from "./types";

interface AuthUserStore {
  userData: null | UserData;
  setUserData: (userData: UserData | null) => void;
}

interface WeatherStore {
  weatherData: null | any; // Replace 'any' with your actual weather data type
  setWeatherData: (weatherData: any | null) => void;
}

interface LocationStore {
  location: string | null;
  setLocation: (location: string | null) => void;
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
      weatherData: null,
      setWeatherData: (weatherData) => set({ weatherData }),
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
