export type UserData = {
  id: string;
  name: string;
  email: string;
  wallet_balance: number;
  role: string;
  department: string;
  token: string;
};

export type WeatherData = {
  condition: any;
  temperature: number;
  humidity: number;
  last_updated: string;
  cloud: number;
};

export type LocationData = {
  lon: number;
  lat: number;
  name: string;
  region: string;
  country: string;
  tz_id: string;
};
