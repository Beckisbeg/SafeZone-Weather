import { useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { 
  WiDaySunny, 
  WiCloudy, 
  WiRain, 
  WiSnow, 
  WiThunderstorm,
  WiHumidity,
  WiCloud,
  WiWindy,
  WiBarometer,
  WiRaindrops,
  WiHot,
  WiStrongWind
} from "react-icons/wi";
import { 
  MdArrowBack,
  MdLocationOn,
  MdAccessTime,
  MdDashboard,
  MdHealthAndSafety,
  MdTrendingUp,
  MdInfoOutline
} from "react-icons/md";
import Button from "../../components/button";

interface WeatherData {
  location: {
    name: string;
    region: string;
    country: string;
    lat: number;
    lon: number;
    tz_id: string;
    localtime: string;
  };
  current: {
    temp_c: number;
    temp_f: number;
    is_day: number;
    condition: {
      text: string;
      code: number;
    };
    wind_mph: number;
    wind_kph: number;
    wind_degree: number;
    wind_dir: string;
    pressure_mb: number;
    pressure_in: number;
    precip_mm: number;
    precip_in: number;
    humidity: number;
    cloud: number;
    feelslike_c: number;
    feelslike_f: number;
    vis_km: number;
    vis_miles: number;
    uv: number;
    gust_mph: number;
    gust_kph: number;
    last_updated: string;
  };
}

export default function WeatherResults() {
  const location = useLocation();
  const navigate = useNavigate();
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null);

  useEffect(() => {
    // Get weather data from navigation state
    if (location.state?.weatherData) {
      setWeatherData(location.state.weatherData);
    } else {
      // If no weather data, redirect back to check weather
      navigate('/weather-health/check-weather');
    }
  }, [location.state, navigate]);

  const getWeatherIcon = (condition: string) => {
    const conditionLower = condition.toLowerCase();
    const iconClass = "text-8xl mx-auto mb-4";
    
    if (conditionLower.includes('sunny') || conditionLower.includes('clear')) {
      return <WiDaySunny className={`${iconClass} text-yellow-400`} />;
    }
    if (conditionLower.includes('cloudy') || conditionLower.includes('overcast')) {
      return <WiCloudy className={`${iconClass} text-gray-400`} />;
    }
    if (conditionLower.includes('rain') || conditionLower.includes('drizzle')) {
      return <WiRain className={`${iconClass} text-blue-400`} />;
    }
    if (conditionLower.includes('snow') || conditionLower.includes('blizzard')) {
      return <WiSnow className={`${iconClass} text-white`} />;
    }
    if (conditionLower.includes('storm') || conditionLower.includes('thunder')) {
      return <WiThunderstorm className={`${iconClass} text-purple-400`} />;
    }
    
    return <WiDaySunny className={`${iconClass} text-yellow-400`} />;
  };

  const getTemperatureColor = (temp: number) => {
    if (temp <= 0) return 'text-blue-400';
    if (temp <= 10) return 'text-cyan-400';
    if (temp <= 20) return 'text-green-400';
    if (temp <= 30) return 'text-yellow-400';
    return 'text-red-400';
  };

  const getUVLevel = (uv: number) => {
    if (uv <= 2) return { level: 'Low', color: 'text-green-400' };
    if (uv <= 5) return { level: 'Moderate', color: 'text-yellow-400' };
    if (uv <= 7) return { level: 'High', color: 'text-orange-400' };
    if (uv <= 10) return { level: 'Very High', color: 'text-red-400' };
    return { level: 'Extreme', color: 'text-purple-400' };
  };

  const getAirQualityAdvice = (humidity: number, cloud: number) => {
    const advice = [];
    if (humidity > 70) {
      advice.push("High humidity - consider using dehumidifier indoors");
    }
    if (cloud > 80) {
      advice.push("Mostly cloudy - good for outdoor activities");
    } else if (cloud < 20) {
      advice.push("Clear skies - remember sun protection");
    }
    return advice;
  };

  if (!weatherData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="glass-card p-8 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent mx-auto mb-4"></div>
          <p className="text-gray-300">Loading weather data...</p>
        </div>
      </div>
    );
  }

  const uvInfo = getUVLevel(weatherData.current.uv);
  const healthAdvice = getAirQualityAdvice(weatherData.current.humidity, weatherData.current.cloud);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <button
            onClick={() => navigate('/weather-health/check-weather')}
            className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-xl transition-colors text-white"
          >
            <MdArrowBack className="text-xl" />
            Check Another Location
          </button>
          
          <div className="flex gap-3">
            <Button
              label="View Dashboard"
              _className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-6 py-3 rounded-xl hover:from-blue-600 hover:to-purple-700"
              onClick={() => navigate('/weather-health/dashboard')}
            />
            <Button
              label="Get Health Recommendations"
              _className="bg-gradient-to-r from-green-500 to-blue-500 text-white px-6 py-3 rounded-xl hover:from-green-600 hover:to-blue-600"
              onClick={() => navigate('/weather-health/recommendations')}
            />
          </div>
        </div>

        {/* Main Weather Card */}
        <div className="glass-card p-8 mb-8 relative overflow-hidden">
          <div className="absolute -top-4 -right-4 w-32 h-32 rounded-full bg-gradient-to-br from-blue-500/10 to-purple-600/10 blur-2xl"></div>
          
          <div className="relative z-10">
            {/* Location Header */}
            <div className="text-center mb-8">
              <div className="flex items-center justify-center gap-2 mb-4">
                <MdLocationOn className="text-2xl text-blue-400" />
                <h1 className="text-3xl font-bold text-white">
                  {weatherData.location.name}
                </h1>
              </div>
              {/* <p className="text-gray-400 text-lg">
                {weatherData.location.region}, {weatherData.location.country}
              </p> */}
              <div className="flex items-center justify-center gap-2 mt-2">
                <MdAccessTime className="text-gray-400" />
                <span className="text-gray-400">
                  {new Date(weatherData.current.last_updated).toLocaleString()}
                </span>
              </div>
            </div>

            {/* Current Weather Display */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
              {/* Weather Icon and Main Info */}
              <div className="text-center">
                {getWeatherIcon(weatherData.current.condition.text)}
                <h2 className="text-2xl font-semibold text-white capitalize mb-2">
                  {weatherData.current.condition.text}
                </h2>
                <div className={`text-6xl font-bold mb-4 ${getTemperatureColor(weatherData.current.temp_c)}`}>
                  {Math.round(weatherData.current.temp_c)}°C
                </div>
                <p className="text-xl text-gray-300">
                  Feels like {Math.round(weatherData.current.feelslike_c)}°C
                </p>
                <p className="text-lg text-gray-400 mt-2">
                  {Math.round(weatherData.current.temp_f)}°F
                </p>
              </div>

              {/* Weather Details */}
              <div className="grid grid-cols-2 gap-4">
                <div className="glass-card p-4 text-center hover-lift">
                  <WiHumidity className="text-3xl text-blue-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-400 mb-1">Humidity</p>
                  <p className="text-xl font-bold text-white">{weatherData.current.humidity}%</p>
                </div>
                
                <div className="glass-card p-4 text-center hover-lift">
                  <WiCloud className="text-3xl text-gray-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-400 mb-1">Cloud Cover</p>
                  <p className="text-xl font-bold text-white">{weatherData.current.cloud}%</p>
                </div>
                
                <div className="glass-card p-4 text-center hover-lift">
                  <WiWindy className="text-3xl text-green-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-400 mb-1">Wind Speed</p>
                  <p className="text-xl font-bold text-white">{weatherData.current.wind_kph} km/h</p>
                  <p className="text-xs text-gray-400">{weatherData.current.wind_dir}</p>
                </div>
                
                <div className="glass-card p-4 text-center hover-lift">
                  <WiBarometer className="text-3xl text-purple-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-400 mb-1">Pressure</p>
                  <p className="text-xl font-bold text-white">{weatherData.current.pressure_mb} mb</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Additional Weather Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="glass-card p-6 text-center hover-lift">
            <MdInfoOutline className="text-4xl text-cyan-400 mx-auto mb-3" />
            <h3 className="text-lg font-semibold text-white mb-2">Visibility</h3>
            <p className="text-2xl font-bold text-white">{weatherData.current.vis_km} km</p>
            <p className="text-sm text-gray-400">{weatherData.current.vis_miles} miles</p>
          </div>

          <div className="glass-card p-6 text-center hover-lift">
            <WiHot className={`text-4xl mx-auto mb-3 ${uvInfo.color}`} />
            <h3 className="text-lg font-semibold text-white mb-2">UV Index</h3>
            <p className="text-2xl font-bold text-white">{weatherData.current.uv}</p>
            <p className={`text-sm font-medium ${uvInfo.color}`}>{uvInfo.level}</p>
          </div>

          <div className="glass-card p-6 text-center hover-lift">
            <WiRaindrops className="text-4xl text-blue-400 mx-auto mb-3" />
            <h3 className="text-lg font-semibold text-white mb-2">Precipitation</h3>
            <p className="text-2xl font-bold text-white">{weatherData.current.precip_mm} mm</p>
            <p className="text-sm text-gray-400">{weatherData.current.precip_in} inches</p>
          </div>

          <div className="glass-card p-6 text-center hover-lift">
            <WiStrongWind className="text-4xl text-yellow-400 mx-auto mb-3" />
            <h3 className="text-lg font-semibold text-white mb-2">Wind Gust</h3>
            <p className="text-2xl font-bold text-white">{weatherData.current.gust_kph} km/h</p>
            <p className="text-sm text-gray-400">{weatherData.current.gust_mph} mph</p>
          </div>
        </div>

        {/* Health Advice Section */}
        {healthAdvice.length > 0 && (
          <div className="glass-card p-6 mb-8">
            <div className="flex items-center gap-3 mb-4">
              <MdHealthAndSafety className="text-2xl text-green-400" />
              <h3 className="text-xl font-bold text-white">Health & Safety Tips</h3>
            </div>
            <div className="space-y-3">
              {healthAdvice.map((tip, index) => (
                <div key={index} className="flex items-start gap-3 p-3 bg-white/5 rounded-lg">
                  <MdInfoOutline className="text-blue-400 mt-0.5 flex-shrink-0" />
                  <p className="text-gray-300">{tip}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div className="glass-card p-6">
          <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <MdTrendingUp className="text-blue-400" />
            Quick Actions
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button
              onClick={() => navigate('/weather-health/check-weather')}
              className="p-4 bg-gradient-to-r from-purple-500/20 to-blue-500/20 rounded-xl hover:from-purple-500/30 hover:to-blue-500/30 transition-all duration-200 text-left"
            >
              <MdLocationOn className="text-2xl text-purple-400 mb-2" />
              <h4 className="font-semibold text-white mb-1">Check Another Location</h4>
              <p className="text-sm text-gray-400">Get weather for different city</p>
            </button>

            <button
              onClick={() => navigate('/weather-health/dashboard')}
              className="p-4 bg-gradient-to-r from-blue-500/20 to-green-500/20 rounded-xl hover:from-blue-500/30 hover:to-green-500/30 transition-all duration-200 text-left"
            >
              <MdDashboard className="text-2xl text-blue-400 mb-2" />
              <h4 className="font-semibold text-white mb-1">Go to Dashboard</h4>
              <p className="text-sm text-gray-400">View your personalized dashboard</p>
            </button>

            <button
              onClick={() => navigate('/weather-health/recommendations')}
              className="p-4 bg-gradient-to-r from-green-500/20 to-yellow-500/20 rounded-xl hover:from-green-500/30 hover:to-yellow-500/30 transition-all duration-200 text-left"
            >
              <MdHealthAndSafety className="text-2xl text-green-400 mb-2" />
              <h4 className="font-semibold text-white mb-1">Health Recommendations</h4>
              <p className="text-sm text-gray-400">Get personalized health advice</p>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
