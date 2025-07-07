import { useEffect, useState, useCallback } from "react";
import { useAuthContext } from "../../context/auth-context";
import { useGetDashboardData } from "../../hooks/useDashboard";
import { useCheckWeather } from "../../hooks/useWeather";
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
  MdLocationOff,
  MdRefresh,
  MdSearch
} from "react-icons/md";
import { RiAiGenerate2 } from "react-icons/ri";

interface HealthRecommendation {
  title: string;
  description: string;
  type: string;
  priority?: string;
  createdAt: string;
}

export default function Dashboard() {
  const { useGetAuthenticatedUser } = useAuthContext();
  const { authUser, isAuthenticated } = useGetAuthenticatedUser();
  const [locationError, setLocationError] = useState<string | null>(null);
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);
  const [searchLocation, setSearchLocation] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [hasRequestedLocation, setHasRequestedLocation] = useState(false);
  
  const { data: dashboardData, isLoading: isDashboardLoading, refetch: refetchDashboard } = useGetDashboardData(isAuthenticated);
  const checkWeatherMutation = useCheckWeather();

  // Debug: Log the dashboard data to see its structure
  useEffect(() => {
    console.log('=== DASHBOARD DEBUG ===');
    console.log('Dashboard data:', dashboardData);
    console.log('Dashboard loading state:', isDashboardLoading);
    console.log('Current weather:', dashboardData?.data?.currentWeather);
    console.log('Recent health recommendations:', dashboardData?.data?.recentHealthRecommendations);
    
    // Check the structure of each recommendation
    if (dashboardData?.data?.recentHealthRecommendations) {
      console.log('Recommendations array:', dashboardData.data.recentHealthRecommendations);
      console.log('First recommendation:', dashboardData.data.recentHealthRecommendations[0]);
      console.log('Number of recommendations:', dashboardData.data.recentHealthRecommendations.length);
    }
    
    console.log('Health recommendations check:', {
      exists: !!dashboardData?.data?.recentHealthRecommendations,
      isArray: Array.isArray(dashboardData?.data?.recentHealthRecommendations),
      hasRecommendations: dashboardData?.data?.recentHealthRecommendations?.length > 0,
      recommendationsLength: dashboardData?.data?.recentHealthRecommendations?.length,
      recommendations: dashboardData?.data?.recentHealthRecommendations
    });
    console.log('=== END DEBUG ===');
  }, [dashboardData, isDashboardLoading]);

  const handleLocationSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchLocation.trim() || isSearching || checkWeatherMutation.isPending) return;
    
    setIsSearching(true);
    setLocationError(null);
    
    try {
      await checkWeatherMutation.mutateAsync({
        locationName: searchLocation.trim()
      });
      
      // Refetch dashboard data after successful search
      await refetchDashboard();
      setSearchLocation("");
    } catch (error) {
      setLocationError("Failed to get weather data for this location.");
      console.error("Weather search error:", error);
    } finally {
      setIsSearching(false);
    }
  };

  const requestUserLocation = useCallback(async () => {
    // Prevent multiple simultaneous requests
    if (isLoadingLocation) return;
    
    setIsLoadingLocation(true);
    setLocationError(null);
    
    if (!navigator.geolocation) {
      setLocationError("Geolocation is not supported by this browser.");
      setIsLoadingLocation(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        
        try {
          await checkWeatherMutation.mutateAsync({
            latitude,
            longitude,
            locationName: `${latitude}, ${longitude}`
          });
          
          // Refetch dashboard data after successful location update
          await refetchDashboard();
        } catch (error) {
          setLocationError("Failed to get weather data for your location.");
          console.error("Weather fetch error:", error);
        } finally {
          setIsLoadingLocation(false);
        }
      },
      (error) => {
        setIsLoadingLocation(false);
        switch (error.code) {
          case error.PERMISSION_DENIED:
            setLocationError("Location access denied. Please enable location permissions.");
            break;
          case error.POSITION_UNAVAILABLE:
            setLocationError("Location information is unavailable.");
            break;
          case error.TIMEOUT:
            setLocationError("Location request timed out.");
            break;
          default:
            setLocationError("An unknown error occurred while getting location.");
            break;
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 600000 // 10 minutes
      }
    );
  }, [checkWeatherMutation, refetchDashboard, isLoadingLocation]);

  useEffect(() => {
    // Only request location once when component mounts and user is authenticated
    if (isAuthenticated && !hasRequestedLocation && !dashboardData?.data?.currentWeather) {
      setHasRequestedLocation(true);
      requestUserLocation();
    }
  }, [isAuthenticated, hasRequestedLocation, dashboardData?.data?.currentWeather, requestUserLocation]);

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
    <div className="w-full min-h-screen">
      {/* Loading state for dashboard data */}
      {isDashboardLoading && (
        <div className="flex items-center justify-center min-h-[50vh]">
          <div className="glass-card p-8 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent mx-auto mb-4"></div>
            <p className="text-gray-400">Loading your dashboard...</p>
          </div>
        </div>
      )}
      
      {/* Error state */}
      {!isDashboardLoading && !dashboardData && (
        <div className="flex items-center justify-center min-h-[50vh]">
          <div className="glass-card p-8 text-center">
            <p className="text-red-400 mb-4">Failed to load dashboard data</p>
            <button 
              onClick={() => refetchDashboard()}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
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
          <div className="mb-8">
            <div className="flex items-center gap-4 mb-6">
              <div className="p-4 rounded-2xl bg-gradient-to-br from-blue-500/20 to-purple-600/20 border border-blue-500/30">
                <MdWavingHand className="text-3xl text-yellow-400" />
              </div>
              <div>
                <h1 className="text-4xl font-bold gradient-text mb-2">
                  {getGreeting()}, {authUser?.data?.user?.name || 'User'}!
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
            
            {dashboardData?.data?.currentWeather ? (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-6">
                    {getWeatherIcon(dashboardData.data.currentWeather.condition?.text || 'clear')}
                    <div>
                      <p className="text-5xl font-bold text-white mb-2">
                        {dashboardData.data.currentWeather.temperature}°C
                      </p>
                      <p className="text-xl text-gray-300 capitalize">
                        {dashboardData.data.currentWeather.condition?.text || 'Clear'}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-gray-400 text-sm mb-1">Feels like</p>
                    <p className="text-2xl font-semibold text-white">
                      {dashboardData.data.currentWeather.feelslike_c || dashboardData.data.currentWeather.temperature}°C
                    </p>
                  </div>
                </div>
                
                <div className="grid grid-cols-3 gap-4">
                  <div className="glass-card p-4 text-center">
                    <WiHumidity className="text-3xl text-blue-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-400">Humidity</p>
                    <p className="text-xl font-bold text-white">{dashboardData.data.currentWeather.humidity}%</p>
                  </div>
                  <div className="glass-card p-4 text-center">
                    <WiCloud className="text-3xl text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-400">Cloud Cover</p>
                    <p className="text-xl font-bold text-white">{dashboardData.data.currentWeather.cloud}%</p>
                  </div>
                  <div className="glass-card p-4 text-center">
                    <MdAccessTime className="text-3xl text-green-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-400">Updated</p>
                    <p className="text-sm font-medium text-white">
                      {new Date(dashboardData.data.currentWeather.last_updated).toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-12">
                {locationError ? (
                  <div className="space-y-4">
                    <MdLocationOff className="text-6xl text-red-500 mx-auto mb-4" />
                    <p className="text-red-400 font-medium">{locationError}</p>
                    <button
                      onClick={requestUserLocation}
                      disabled={isLoadingLocation}
                      className="flex items-center gap-2 mx-auto px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all duration-200 disabled:opacity-50"
                    >
                      <MdRefresh className={`text-lg ${isLoadingLocation ? 'animate-spin' : ''}`} />
                      {isLoadingLocation ? 'Getting Location...' : 'Try Again'}
                    </button>
                  </div>
                ) : isLoadingLocation ? (
                  <div className="space-y-4">
                    <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent mx-auto"></div>
                    <p className="text-gray-400">Getting your location...</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <RiAiGenerate2 className="text-6xl text-gray-500 mx-auto mb-4" />
                    <p className="text-gray-400">No weather data available</p>
                    <p className="text-sm text-gray-500 mt-2">Allow location access to get weather data</p>
                    <button
                      onClick={requestUserLocation}
                      className="flex items-center gap-2 mx-auto px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg hover:from-blue-600 hover:to-purple-700 transition-all duration-200"
                    >
                      <MdLocationOn className="text-lg" />
                      Allow Location
                    </button>
                  </div>
                )}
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
            
            {/* Search Form */}
            <form onSubmit={handleLocationSearch} className="mb-6">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={searchLocation}
                  onChange={(e) => setSearchLocation(e.target.value)}
                  placeholder="Search location..."
                  className="flex-1 px-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500"
                />
                <button
                  type="submit"
                  disabled={isSearching || !searchLocation.trim()}
                  className="px-4 py-2 bg-gradient-to-r from-green-500 to-blue-500 text-white rounded-lg hover:from-green-600 hover:to-blue-600 transition-all duration-200 disabled:opacity-50"
                >
                  {isSearching ? (
                    <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                  ) : (
                    <MdSearch className="text-lg" />
                  )}
                </button>
              </div>
            </form>
            
            {dashboardData?.data?.currentWeather?.location ? (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                  <p className="text-sm text-gray-400 mb-1">City</p>
                  <p className="text-lg font-semibold text-white">{dashboardData.data.currentWeather.location.name}</p>
                </div>
                <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                  <p className="text-sm text-gray-400 mb-1">Region</p>
                  <p className="text-lg font-semibold text-white">{dashboardData.data.currentWeather.location.region}</p>
                </div>
                <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                  <p className="text-sm text-gray-400 mb-1">Country</p>
                  <p className="text-lg font-semibold text-white">{dashboardData.data.currentWeather.location.country}</p>
                </div>
                <div className="p-4 rounded-xl bg-white/5 border border-white/10">
                  <p className="text-sm text-gray-400 mb-1">Coordinates</p>
                  <p className="text-sm font-mono text-white">{dashboardData.data.currentWeather.location.lat}, {dashboardData.data.currentWeather.location.lon}</p>
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <MdLocationOn className="text-5xl text-gray-500 mx-auto mb-4" />
                <p className="text-gray-400">No location data available</p>
                <p className="text-sm text-gray-500 mt-2">Search for a location or enable location to see weather data</p>
                <button
                  onClick={requestUserLocation}
                  disabled={isLoadingLocation}
                  className="mt-4 flex items-center gap-2 mx-auto px-6 py-3 bg-gradient-to-r from-green-500 to-blue-500 text-white rounded-lg hover:from-green-600 hover:to-blue-600 transition-all duration-200 disabled:opacity-50"
                >
                  {isLoadingLocation ? (
                    <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                  ) : (
                    <MdLocationOn className="text-lg" />
                  )}
                  {isLoadingLocation ? 'Getting Location...' : 'Use Current Location'}
                </button>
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
            
            {dashboardData?.data?.recentHealthRecommendations?.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {dashboardData.data.recentHealthRecommendations.slice(0, 3).map((recommendation: HealthRecommendation, index: number) => (
                  <div key={index} className="p-6 rounded-xl bg-gradient-to-br from-blue-500/10 to-purple-600/10 border border-blue-500/20 hover-lift">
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
                <div className="p-6 rounded-xl bg-gradient-to-br from-blue-500/10 to-purple-600/10 border border-blue-500/20 hover-lift">
                  <div className="text-center">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center mx-auto mb-4 glow-blue">
                      <span className="text-2xl">🌡️</span>
                    </div>
                    <h3 className="text-lg font-semibold text-white mb-2">Temperature Alert</h3>
                    <p className="text-sm text-gray-400">
                      {dashboardData?.data?.currentWeather 
                        ? `Current weather is ${dashboardData.data.currentWeather.temperature}°C - ${getTemperatureAdvice(dashboardData.data.currentWeather.temperature)}`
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
                        ? `Humidity is ${dashboardData.data.currentWeather.humidity}% - ${getHumidityAdvice(dashboardData.data.currentWeather.humidity)}`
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
                        ? `Cloud cover is ${dashboardData.data.currentWeather.cloud}% - ${getUVAdvice(dashboardData.data.currentWeather.cloud)}`
                        : 'Enable location to get UV protection insights'
                      }
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
        </>
      )}
    </div>
  );
}
