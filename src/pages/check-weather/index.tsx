import Button from "../../components/button";
import { useState } from "react";
import { useCheckWeather } from "../../hooks/useWeather";
import { toast } from "react-toastify";
import { useLocationStore, useWeatherStore } from "../../store/store";
import { useNavigate } from "react-router-dom";
import LocationPicker from "../../components/LocationPicker";
import { notificationService } from "../../services/notificationService";
import { 
  MdLocationOn, 
  MdCloudQueue,
  MdWbSunny,
  MdEmail
} from "react-icons/md";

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

export default function CheckWeather() {
  const navigate = useNavigate();
  const { mutateAsync: checkWeatherCondition, isPending } = useCheckWeather();
  const setLocation = useLocationStore((state) => state.setLocation);
  const setWeatherCondition = useWeatherStore(
    (state) => state.setWeatherCondition
  );
  const [selectedLocation, setSelectedLocation] = useState<LocationData | null>(null);
  const [isEmailSending, setIsEmailSending] = useState(false);
  const [lastWeatherData, setLastWeatherData] = useState<unknown>(null);

  const handleLocationSelect = (location: LocationData) => {
    setSelectedLocation(location);
  };

  const handleSendEmail = async () => {
    if (!lastWeatherData || !selectedLocation) {
      toast.error("Please check weather first before sending email");
      return;
    }

    setIsEmailSending(true);
    try {
      await notificationService.sendWeatherEmail({
        weatherData: lastWeatherData,
        location: selectedLocation
      });
      
      toast.success("Weather report sent to your email successfully!");
    } catch (error) {
      console.error("Failed to send email:", error);
      toast.error("Failed to send weather report email. Please try again.");
    } finally {
      setIsEmailSending(false);
    }
  };

  const handleCheckWeather = async () => {
    if (!selectedLocation?.coordinates) {
      toast.error("Please select a location first");
      return;
    }

    try {
      const weatherPayload = {
        latitude: selectedLocation.coordinates.latitude,
        longitude: selectedLocation.coordinates.longitude,
        locationName: selectedLocation.name,
      };
      
      const result = await checkWeatherCondition(weatherPayload);
      if (result.status === 200) {
        const weatherData = result?.data?.data;
        const responseMessage = result?.data?.message;
        
        // Store weather data for email functionality
        setLastWeatherData(weatherData);
        
        // Store weather data in state for other components
        setLocation(weatherData?.location);
        setWeatherCondition({
          condition: weatherData?.current?.condition,
          temperature: weatherData?.current?.temp_c,
          humidity: weatherData?.current?.humidity,
          last_updated: weatherData?.current?.last_updated,
          cloud: weatherData?.current?.cloud,
        });
        
        toast.success(responseMessage);
        
        // Navigate to weather results page with full weather data
        navigate("/weather-health/weather-results", { 
          state: { weatherData } 
        });
      } else {
        toast.error("Something went wrong, please try again later");
      }
    } catch {
      toast.error("Failed to get weather data");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-6">
      <div className="w-full max-w-4xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-4 mb-6">
            <div className="p-4 rounded-2xl bg-gradient-to-br from-blue-500/20 to-purple-600/20 border border-blue-500/30">
              <MdLocationOn className="text-4xl text-blue-400" />
            </div>
            <div>
              <h1 className="text-4xl font-bold gradient-text mb-2">
                Check Weather Conditions
              </h1>
              <p className="text-gray-400">
                Get real-time weather data for any location
              </p>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Location Selection */}
          <div className="glass-card p-6">
            <LocationPicker
              onLocationSelect={handleLocationSelect}
              initialLocation={selectedLocation || undefined}
              showMap={true}
            />
          </div>

          {/* Action Section */}
          <div className="glass-card p-6 flex flex-col justify-center">
            <div className="text-center mb-6">
              <h3 className="text-xl font-semibold text-white mb-2">Selected Location</h3>
              {selectedLocation ? (
                <div className="space-y-2">
                  <p className="text-blue-400 font-medium">{selectedLocation.name}</p>
                  {selectedLocation.formattedAddress && (
                    <p className="text-gray-400 text-sm">{selectedLocation.formattedAddress}</p>
                  )}
                  {selectedLocation.coordinates && (
                    <p className="text-gray-500 text-xs">
                      {selectedLocation.coordinates.latitude.toFixed(4)}, {selectedLocation.coordinates.longitude.toFixed(4)}
                    </p>
                  )}
                </div>
              ) : (
                <p className="text-gray-400">Please select a location</p>
              )}
            </div>

            {/* Action Buttons */}
            <div className="space-y-4">
              {/* Check Weather Button */}
              <Button
                label={isPending ? "Checking Weather..." : "Check Weather"}
                _className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-8 py-4 rounded-xl hover:from-blue-600 hover:to-purple-700 disabled:opacity-50 w-full"
                loading={isPending}
                onClick={handleCheckWeather}
                disabled={!selectedLocation?.coordinates || isPending}
              />

              {/* Send Email Button */}
              {!!lastWeatherData && (
                <button
                  onClick={handleSendEmail}
                  disabled={isEmailSending}
                  className="bg-gradient-to-r from-green-500 to-teal-600 text-white px-8 py-3 rounded-xl hover:from-green-600 hover:to-teal-700 disabled:opacity-50 w-full flex items-center justify-center gap-2 transition-all duration-200"
                >
                  {isEmailSending ? (
                    <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent" />
                  ) : (
                    <MdEmail className="text-lg" />
                  )}
                  {isEmailSending ? "Sending Email..." : "Send Weather Report"}
                </button>
              )}
            </div>

            {/* Info Text */}
            {!!lastWeatherData && (
              <div className="mt-4 p-3 bg-green-500/10 border border-green-500/30 rounded-lg">
                <p className="text-sm text-green-400 text-center">
                  ✅ Weather data available - You can now send an email report!
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Weather Icons Decoration */}
        <div className="flex justify-center items-center gap-8 mt-8 opacity-30">
          <MdWbSunny className="text-4xl text-yellow-400" />
          <MdCloudQueue className="text-4xl text-blue-400" />
          <MdLocationOn className="text-4xl text-green-400" />
        </div>
      </div>
    </div>
  );
}
