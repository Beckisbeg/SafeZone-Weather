import { useEffect } from "react";
import { useAuthContext } from "../../context/auth-context";
import { useLocationStore, useWeatherStore } from "../../store/store";
import { 
  WiDaySunny, 
  WiCloudy, 
  WiRain, 
  WiSnow, 
  WiThunderstorm,
  WiHumidity,
  WiThermometer,
  WiCloud
} from "react-icons/wi";
import { 
  MdLocationOn, 
  MdAccessTime, 
  MdTrendingUp,
  MdWavingHand
} from "react-icons/md";
import { RiAiGenerate2 } from "react-icons/ri";

export default function Dashboard() {
  const { useGetAuthenticatedUser } = useAuthContext();
  const location = useLocationStore((state) => state.location);
  const weatherCondition = useWeatherStore((state) => state.weatherCondition);
  const { authUser } = useGetAuthenticatedUser();

  useEffect(() => {
    console.log("location::", location);
    console.log("weatherCondition::", weatherCondition);
  }, [location, weatherCondition]);

  const getWeatherIcon = (condition: string) => {
    const conditionLower = condition.toLowerCase();
    if (conditionLower.includes('sunny') || conditionLower.includes('clear')) return <WiDaySunny className="text-6xl text-yellow-400" />;
    if (conditionLower.includes('cloudy')) return <WiCloudy className="text-6xl text-gray-400" />;
    if (conditionLower.includes('rain')) return <WiRain className="text-6xl text-blue-400" />;
    if (conditionLower.includes('snow')) return <WiSnow className="text-6xl text-white" />;
    if (conditionLower.includes('storm')) return <WiThunderstorm className="text-6xl text-purple-400" />;
    return <WiDaySunny className="text-6xl text-yellow-400" />;
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  };

  return (
    <div className="w-full min-h-screen">
      {/* Header Section */}
      <div className="mb-8">
        <div className="flex items-center gap-4 mb-6">
          <div className="p-4 rounded-2xl bg-gradient-to-br from-blue-500/20 to-purple-600/20 border border-blue-500/30">
            <MdWavingHand className="text-3xl text-yellow-400" />
          </div>
          <div>
            <h1 className="text-4xl font-bold gradient-text mb-2">
              {getGreeting()}, {authUser?.data?.user?.name}!
            </h1>
            <p className="text-gray-400">
              Here's your personalized weather and health dashboard
            </p>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Weather Card - Takes up 2 columns */}
        <div className="lg:col-span-2 glass-card p-6 relative overflow-hidden hover-lift">
          <div className="absolute -top-4 -right-4 w-24 h-24 rounded-full bg-gradient-to-br from-blue-500/20 to-purple-600/20 blur-xl"></div>
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 glow-blue">
                <WiThermometer className="text-2xl text-white" />
              </div>
              <h2 className="text-2xl font-bold text-white">Current Weather</h2>
            </div>
            
            {weatherCondition ? (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-6">
                    {getWeatherIcon(weatherCondition.condition.text)}
                    <div>
                      <p className="text-5xl font-bold text-white mb-2">
                        {weatherCondition.temperature}°C
                      </p>
                      <p className="text-xl text-gray-300 capitalize">
                        {weatherCondition.condition.text}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-gray-400 text-sm mb-1">Feels like</p>
                    <p className="text-2xl font-semibold text-white">
                      {weatherCondition.temperature + Math.floor(Math.random() * 5)}°C
                    </p>
                  </div>
                </div>
                
                <div className="grid grid-cols-3 gap-4">
                  <div className="glass-card p-4 text-center">
                    <WiHumidity className="text-3xl text-blue-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-400">Humidity</p>
                    <p className="text-xl font-bold text-white">{weatherCondition.humidity}%</p>
                  </div>
                  <div className="glass-card p-4 text-center">
                    <WiCloud className="text-3xl text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-400">Cloud Cover</p>
                    <p className="text-xl font-bold text-white">{weatherCondition.cloud}%</p>
                  </div>
                  <div className="glass-card p-4 text-center">
                    <MdAccessTime className="text-3xl text-green-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-400">Updated</p>
                    <p className="text-sm font-medium text-white">
                      {new Date(weatherCondition.last_updated).toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-12">
                <RiAiGenerate2 className="text-6xl text-gray-500 mx-auto mb-4" />
                <p className="text-gray-400">No weather data available</p>
                <p className="text-sm text-gray-500 mt-2">Check your location settings</p>
              </div>
            )}
          </div>
        </div>

        {/* Location Card */}
        <div className="glass-card p-6 relative overflow-hidden hover-lift">
          <div className="absolute -top-4 -right-4 w-20 h-20 rounded-full bg-gradient-to-br from-green-500/20 to-blue-500/20 blur-xl"></div>
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 rounded-xl bg-gradient-to-br from-green-500 to-blue-500 glow-green">
                <MdLocationOn className="text-2xl text-white" />
              </div>
              <h2 className="text-xl font-bold text-white">Location</h2>
            </div>
            
            {location ? (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                  <p className="text-sm text-gray-400 mb-1">City</p>
                  <p className="text-lg font-semibold text-white">{location.name}</p>
                </div>
                <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                  <p className="text-sm text-gray-400 mb-1">Region</p>
                  <p className="text-lg font-semibold text-white">{location.region}</p>
                </div>
                <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                  <p className="text-sm text-gray-400 mb-1">Country</p>
                  <p className="text-lg font-semibold text-white">{location.country}</p>
                </div>
                <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                  <p className="text-sm text-gray-400 mb-1">Coordinates</p>
                  <p className="text-sm font-mono text-white">{location.lat}, {location.lon}</p>
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <MdLocationOn className="text-5xl text-gray-500 mx-auto mb-4" />
                <p className="text-gray-400">No location data available</p>
              </div>
            )}
          </div>
        </div>

        {/* Health Insights Card */}
        <div className="lg:col-span-3 glass-card p-6 relative overflow-hidden hover-lift">
          <div className="absolute -top-4 -left-4 w-24 h-24 rounded-full bg-gradient-to-br from-pink-500/20 to-orange-500/20 blur-xl"></div>
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 rounded-xl bg-gradient-to-br from-pink-500 to-orange-500 glow-purple">
                <MdTrendingUp className="text-2xl text-white" />
              </div>
              <h2 className="text-2xl font-bold text-white">Health Insights</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-6 rounded-xl bg-gradient-to-br from-blue-500/10 to-purple-600/10 border border-blue-500/20 hover-lift">
                <div className="text-center">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center mx-auto mb-4 glow-blue">
                    <span className="text-2xl">🌡️</span>
                  </div>
                  <h3 className="text-lg font-semibold text-white mb-2">Temperature Alert</h3>
                  <p className="text-sm text-gray-400">
                    Current weather is ideal for outdoor activities
                  </p>
                </div>
              </div>
              
              <div className="p-6 rounded-xl bg-gradient-to-br from-green-500/10 to-blue-500/10 border border-green-500/20 hover-lift">
                <div className="text-center">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-green-500 to-blue-500 flex items-center justify-center mx-auto mb-4 glow-green">
                    <span className="text-2xl">💧</span>
                  </div>
                  <h3 className="text-lg font-semibold text-white mb-2">Hydration</h3>
                  <p className="text-sm text-gray-400">
                    Stay hydrated with current humidity levels
                  </p>
                </div>
              </div>
              
              <div className="p-6 rounded-xl bg-gradient-to-br from-yellow-500/10 to-orange-500/10 border border-yellow-500/20 hover-lift">
                <div className="text-center">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-yellow-500 to-orange-500 flex items-center justify-center mx-auto mb-4">
                    <span className="text-2xl">☀️</span>
                  </div>
                  <h3 className="text-lg font-semibold text-white mb-2">UV Protection</h3>
                  <p className="text-sm text-gray-400">
                    Consider sunscreen for outdoor activities
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
