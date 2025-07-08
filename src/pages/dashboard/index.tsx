import { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useAuthContext } from "../../context/auth-context";
import { useGetDashboardData } from "../../hooks/useDashboard";
import { useCheckWeather } from "../../hooks/useWeather";
import LocationPicker from "../../components/LocationPicker";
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
  MdWavingHand,
  MdHealthAndSafety,
  MdRefresh
} from "react-icons/md";
import { RiAiGenerate2 } from "react-icons/ri";

interface LocationData {
  name: string;
  coordinates?: {
    latitude: number;
    longitude: number;
  };
  formattedAddress?: string;
  city?: string;
  state?: string;
  country?: string;
}

export default function Dashboard() {
  const navigate = useNavigate();
  const { useGetAuthenticatedUser } = useAuthContext();
  const { authUser, isAuthenticated } = useGetAuthenticatedUser();
  const { data: dashboardData, isLoading: isDashboardLoading, refetch: refetchDashboard } = useGetDashboardData(isAuthenticated);
  const checkWeatherMutation = useCheckWeather();
  const [selectedLocation, setSelectedLocation] = useState<LocationData | null>(null);

  // Debug: Log the dashboard data to see its structure
  useEffect(() => {
    console.log('=== DASHBOARD DEBUG ===');
    console.log('Dashboard data:', dashboardData);
    console.log('Dashboard loading state:', isDashboardLoading);
    console.log('Current weather:', dashboardData?.data?.currentWeather);
    console.log('Recent searches:', dashboardData?.data?.recentSearches);
    console.log('Recent health recommendations:', dashboardData?.data?.recentHealthRecommendations);
    
    // Check the structure of each recommendation
    if (dashboardData?.data?.recentHealthRecommendations) {
      console.log('Recommendations array:', dashboardData.data.recentHealthRecommendations);
      console.log('First recommendation:', dashboardData.data.recentHealthRecommendations[0]);
      console.log('Number of recommendations:', dashboardData.data.recentHealthRecommendations.length);
    }
    
    // Check recent searches structure
    if (dashboardData?.data?.recentSearches) {
      console.log('Recent searches array:', dashboardData.data.recentSearches);
      console.log('First search:', dashboardData.data.recentSearches[0]);
      console.log('Location data:', dashboardData.data.recentSearches[0]?.location);
    }
    
    console.log('Health recommendations check:', {
      exists: !!dashboardData?.data?.recentHealthRecommendations,
      isArray: Array.isArray(dashboardData?.data?.recentHealthRecommendations),
      hasRecommendations: dashboardData?.data?.recentHealthRecommendations && dashboardData.data.recentHealthRecommendations.length > 0,
      recommendationsLength: dashboardData?.data?.recentHealthRecommendations?.length,
      recommendations: dashboardData?.data?.recentHealthRecommendations,
      flattenedCount: dashboardData?.data?.recentHealthRecommendations?.flatMap(group => group.recommendations || []).length
    });
    console.log('=== END DEBUG ===');
  }, [dashboardData, isDashboardLoading]);

  const handleLocationSelect = useCallback(async (location: LocationData) => {
    if (!location.coordinates) return;
    
    try {
      await checkWeatherMutation.mutateAsync({
        latitude: location.coordinates.latitude,
        longitude: location.coordinates.longitude,
        locationName: location.name
      });
      
      setSelectedLocation(location);
      // Refetch dashboard data after successful search
      await refetchDashboard();
    } catch (error) {
      console.error("Weather search error:", error);
    }
  }, [checkWeatherMutation, refetchDashboard]);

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

  const getRecommendationIcon = (type: string) => {
    switch (type?.toLowerCase()) {
      case 'general':
        return '💡';
      case 'medication':
        return '💊';
      case 'activity':
        return '🏃';
      case 'precaution':
        return '⚠️';
      case 'emergency':
        return '🚨';
      case 'temperature':
        return '🌡️';
      case 'humidity':
        return '💧';
      case 'air_quality':
        return '💨';
      case 'uv':
        return '☀️';
      case 'respiratory':
        return '🫁';
      default:
        return '💡';
    }
  };

  const getTemperatureAdvice = (temp: number) => {
    if (temp < 0) return 'Very cold! Stay warm indoors';
    if (temp < 10) return 'Cold weather, dress warmly';
    if (temp < 20) return 'Cool weather, light jacket recommended';
    if (temp < 30) return 'Comfortable temperature for outdoor activities';
    return 'Hot weather, stay hydrated and seek shade';
  };

  const getHumidityAdvice = (humidity: number) => {
    if (humidity < 30) return 'Low humidity, stay hydrated';
    if (humidity < 60) return 'Comfortable humidity levels';
    return 'High humidity, stay cool and hydrated';
  };

  const getUVAdvice = (cloudCover: number) => {
    if (cloudCover < 20) return 'Clear sky, use sunscreen';
    if (cloudCover < 60) return 'Partly cloudy, UV protection recommended';
    return 'Cloudy sky, reduced UV exposure';
  };

  // Debug function to test recommendations
  // const testRecommendations = async () => {
  //   try {
  //     const response = await fetch('/api/test/test-recommendations', {
  //       method: 'POST',
  //       headers: {
  //         'Authorization': `Bearer ${localStorage.getItem('token')}`,
  //         'Content-Type': 'application/json'
  //       }
  //     });
  //     
  //     if (response.ok) {
  //       console.log('Test recommendations created successfully');
  //       // Refetch dashboard data to see the new recommendations
  //       refetchDashboard();
  //     } else {
  //       console.error('Failed to create test recommendations');
  //     }
  //   } catch (error) {
  //     console.error('Error creating test recommendations:', error);
  //   }
  // };

  // Test function to manually call dashboard API
  // const testDashboardAPI = async () => {
  //   try {
  //     console.log('Testing dashboard API call...');
  //     const response = await fetch('http://localhost:5075/api/dashboard', {
  //       method: 'GET',
  //       headers: {
  //         'Content-Type': 'application/json',
  //       },
  //       credentials: 'include' // This should include cookies
  //     });
  //     
  //     console.log('API Response status:', response.status);
  //     const data = await response.json();
  //     console.log('API Response data:', data);
  //     
  //     if (data.data && data.data.recentHealthRecommendations) {
  //       console.log('Health recommendations from API:', data.data.recentHealthRecommendations);
  //     }
  //   } catch (error) {
  //     console.error('Error testing dashboard API:', error);
  //   }
  // };

  return (
    <div className="w-full min-h-screen responsive-padding">
      {/* Loading state for dashboard data */}
      {isDashboardLoading && (
        <div className="flex items-center justify-center min-h-[50vh]">
          <div className="glass-card card-responsive text-center">
            <div className="animate-spin rounded-full h-8 w-8 sm:h-12 sm:w-12 border-4 border-blue-500 border-t-transparent mx-auto mb-4"></div>
            <p className="text-gray-400 text-sm sm:text-base">Loading your dashboard...</p>
          </div>
        </div>
      )}
      
      {/* Error state */}
      {!isDashboardLoading && !dashboardData && (
        <div className="flex items-center justify-center min-h-[50vh]">
          <div className="glass-card card-responsive text-center">
            <p className="text-red-400 mb-4 text-sm sm:text-base">Failed to load dashboard data</p>
            <button 
              onClick={() => refetchDashboard()}
              className="btn-responsive bg-blue-500 text-white border-0 hover:bg-blue-600 interactive-element"
            >
              Retry
            </button>
          </div>
        </div>
      )}

      {/* Main dashboard content */}
      {!isDashboardLoading && dashboardData && (
        <>
          {/* Header Section */}
          <div className="mb-6 sm:mb-8">
            <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6 mb-4 sm:mb-6">
              <div className="ml-16 flex gap-3 sm:gap-4">
                <div className="h-fit p-3 sm:p-4 rounded-xl sm:rounded-2xl bg-gradient-to-br from-blue-500/20 to-purple-600/20 border border-blue-500/30">
                  <MdWavingHand className="text-2xl sm:text-3xl text-yellow-400" />
                </div>
                <div>
                  <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold gradient-text mb-1 sm:mb-2">
                    {getGreeting()}, {authUser?.data?.user?.name || 'User'}!
                  </h1>
                  <p className="text-sm sm:text-base text-gray-400">
                    Here's your personalized weather and health dashboard
                  </p>
                </div>
              </div>
              
              {/* Quick Actions - Mobile Optimized */}
              <div className="flex gap-2 sm:gap-3 ml-auto">
                <button 
                  onClick={() => refetchDashboard()}
                  className="p-2 sm:p-3 rounded-lg sm:rounded-xl bg-white/10 hover:bg-white/20 text-white transition-all duration-300 interactive-element"
                  title="Refresh"
                >
                  <MdRefresh className="text-lg sm:text-xl" />
                </button>
              </div>
            </div>
          </div>

      {/* Main Content Grid - Responsive */}
      <div className="  grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        {/* Weather Card - Takes up 2 columns on large screens */}
        <div className="lg:col-span-2 glass-card card-responsive relative overflow-hidden hover-lift">
          <div className="absolute -top-4 -right-4 w-16 h-16 sm:w-24 sm:h-24 rounded-full bg-gradient-to-br from-blue-500/20 to-purple-600/20 blur-xl"></div>
          <div className="relative z-10">
            <div className="flex items-center gap-2 sm:gap-3 mb-4 sm:mb-6">
              <div className="p-3 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 glow-blue">
                <WiThermometer className="text-2xl text-white" />
              </div>
              <h2 className="text-2xl font-bold text-white flex-1">Current Weather</h2>
              <button
                onClick={() => refetchDashboard()}
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
                title="Refresh weather data"
              >
                <MdRefresh className="text-xl text-white" />
              </button>
            </div>
            
            {dashboardData?.data?.currentWeather ? (
              <div className="space-y-3 sm:space-y-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {getWeatherIcon(dashboardData.data.currentWeather.current?.condition?.text || 'clear')}
                    <div>
                      <p className="text-4xl sm:text-5xl font-bold text-white">
                        {dashboardData.data.currentWeather.current?.temp_c || dashboardData.data.currentWeather.temperature}°C
                      </p>
                      <p className=" text-gray-300 capitalize">
                        {dashboardData.data.currentWeather.current?.condition?.text || dashboardData.data.currentWeather.condition?.text || 'Clear'}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-gray-400 text-sm mb-1">Feels like</p>
                    <p className="text-2xl font-semibold text-white">
                      {dashboardData.data.currentWeather.current?.feelslike_c || dashboardData.data.currentWeather.feelslike_c || dashboardData.data.currentWeather.temperature}°C
                    </p>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 sm:grid-cols-3 sm:gap-4">
                  <div className="glass-card p-4 text-center">
                    <WiHumidity className="text-3xl text-blue-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-400">Humidity</p>
                    <p className="text-xl font-bold text-white">{dashboardData.data.currentWeather.current?.humidity || dashboardData.data.currentWeather.humidity}%</p>
                  </div>
                  <div className="glass-card p-4 text-center">
                    <WiCloud className="text-3xl text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-400">Cloud Cover</p>
                    <p className="text-xl font-bold text-white">{dashboardData.data.currentWeather.current?.cloud || dashboardData.data.currentWeather.cloud}%</p>
                  </div>
                  <div className="glass-card p-4 text-center col-span-2 sm:col-span-1">
                    <MdAccessTime className="text-3xl text-green-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-400">Updated</p>
                    <p className="text-sm font-medium text-white">
                      {dashboardData.data.currentWeather.current?.last_updated || dashboardData.data.currentWeather.last_updated 
                        ? new Date(dashboardData.data.currentWeather.current?.last_updated || dashboardData.data.currentWeather.last_updated!).toLocaleTimeString()
                        : 'Unknown'
                      }
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-12">
                <div className="space-y-4">
                  <RiAiGenerate2 className="text-6xl text-gray-500 mx-auto mb-4" />
                  <p className="text-gray-400">No weather data available</p>
                  <p className="text-sm text-gray-500 mt-2">Use the location picker to get weather data for any location</p>
                </div>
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
            
            {/* Location Picker Component */}
            <LocationPicker
              onLocationSelect={handleLocationSelect}
              initialLocation={selectedLocation || undefined}
              showMap={true}
              className="mb-4"
            />
            
            {/* Current Location Display */}
            {dashboardData?.data?.recentSearches && dashboardData.data.recentSearches.length > 0 && (
              <div className="mt-6 space-y-4">
                <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                  <p className="text-sm text-gray-400 mb-1">Current Location</p>
                  <p className="text-lg font-semibold text-white">
                    {dashboardData.data.recentSearches[0].location.city || 'Unknown City'}
                  </p>
                </div>
                {dashboardData.data.recentSearches[0].location.state && (
                  <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                    <p className="text-sm text-gray-400 mb-1">Region</p>
                    <p className="text-lg font-semibold text-white">{dashboardData.data.recentSearches[0].location.state}</p>
                  </div>
                )}
                <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                  <p className="text-sm text-gray-400 mb-1">Country</p>
                  <p className="text-lg font-semibold text-white">
                    {dashboardData.data.recentSearches[0].location.country || 'Unknown Country'}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Health Insights Card */}
        <div className="col-span-full glass-card p-6 relative overflow-hidden hover-lift">
          <div className="absolute -top-4 -left-4 w-24 h-24 rounded-full bg-gradient-to-br from-pink-500/20 to-orange-500/20 blur-xl"></div>
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 rounded-xl bg-gradient-to-br from-pink-500 to-orange-500 glow-purple">
                <MdTrendingUp className="text-2xl text-white" />
              </div>
              <h2 className="text-2xl font-bold text-white">Health Insights</h2>
            </div>
            
            {dashboardData?.data?.recentHealthRecommendations && dashboardData.data.recentHealthRecommendations.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {dashboardData.data.recentHealthRecommendations
                  .flatMap((group) => group.recommendations || [])
                  .slice(0, 3)
                  .map((recommendation, index: number) => (
                    <div key={recommendation._id || index} className="p-6 rounded-xl bg-gradient-to-br from-blue-500/10 to-purple-600/10 border border-blue-500/20 hover-lift">
                      <div className="text-center">
                        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center mx-auto mb-4 glow-blue">
                          <span className="text-2xl">{getRecommendationIcon(recommendation.type)}</span>
                        </div>
                        <h3 className="text-lg font-semibold text-white mb-2">{recommendation.title}</h3>
                        <p className="text-sm text-gray-400">
                          {recommendation.description}
                        </p>
                      </div>
                    </div>
                  ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 w-full">
                {/* Card 1: Temperature */}
                <div className="p-2 sm:p-6 rounded-xl bg-gradient-to-br from-blue-500/10 to-purple-600/10 border border-blue-500/20 hover-lift">
                  <div className="text-center">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center mx-auto mb-4 glow-blue">
                      <span className="text-2xl">🌡️</span>
                    </div>
                    <h3 className="text-lg font-semibold text-white mb-2">Temperature Alert</h3>
                    <p className="text-sm text-gray-400">
                      {dashboardData?.data?.currentWeather 
                        ? `Current weather is ${dashboardData.data.currentWeather.current?.temp_c || dashboardData.data.currentWeather.temperature || 0}°C - ${getTemperatureAdvice(dashboardData.data.currentWeather.current?.temp_c || dashboardData.data.currentWeather.temperature || 0)}`
                        : 'Enable location to get temperature insights'
                      }
                    </p>
                  </div>
                </div>
                
                {/* Card 2: Hydration */}
                <div className="p-6 rounded-xl bg-gradient-to-br from-green-500/10 to-blue-500/10 border border-green-500/20 hover-lift">
                  <div className="text-center">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-green-500 to-blue-500 flex items-center justify-center mx-auto mb-4 glow-green">
                      <span className="text-2xl">💧</span>
                    </div>
                    <h3 className="text-lg font-semibold text-white mb-2">Hydration</h3>
                    <p className="text-sm text-gray-400">
                      {dashboardData?.data?.currentWeather 
                        ? `Humidity is ${dashboardData.data.currentWeather.current?.humidity || dashboardData.data.currentWeather.humidity || 0}% - ${getHumidityAdvice(dashboardData.data.currentWeather.current?.humidity || dashboardData.data.currentWeather.humidity || 0)}`
                        : 'Enable location to get hydration insights'
                      }
                    </p>
                  </div>
                </div>
                
                {/* Card 3: UV Protection */}
                <div className="p-6 rounded-xl bg-gradient-to-br from-yellow-500/10 to-orange-500/10 border border-yellow-500/20 hover-lift">
                  <div className="text-center">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-yellow-500 to-orange-500 flex items-center justify-center mx-auto mb-4 glow-yellow">
                      <span className="text-2xl">☀️</span>
                    </div>
                    <h3 className="text-lg font-semibold text-white mb-2">UV Protection</h3>
                    <p className="text-sm text-gray-400">
                      {dashboardData?.data?.currentWeather 
                        ? `Cloud cover is ${dashboardData.data.currentWeather.current?.cloud || dashboardData.data.currentWeather.cloud || 0}% - ${getUVAdvice(dashboardData.data.currentWeather.current?.cloud || dashboardData.data.currentWeather.cloud || 0)}`
                        : 'Enable location to get UV protection insights'
                      }
                    </p>
                  </div>
                </div>
              </div>
            )}
            
            {/* Generate Recommendation Button */}
            <div className="mt-6 text-center">
              <button
                onClick={() => navigate("/weather-health/generate-recommendation")}
                className="inline-flex items-center gap-3 px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-xl hover:from-purple-600 hover:to-pink-600 transition-all duration-200"
              >
                <MdHealthAndSafety className="text-xl" />
                Generate Personalized Recommendation
              </button>
            </div>
          </div>
        </div>
      </div>
        </>
      )}
    </div>
  );
}
