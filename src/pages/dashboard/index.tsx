import { useEffect } from "react";
import { useAuthContext } from "../../context/auth-context";
import { useLocationStore, useWeatherStore } from "../../store/store";

export default function Dashboard() {
  const { useGetAuthenticatedUser } = useAuthContext();
  const location = useLocationStore((state) => state.location);
  const weatherCondition = useWeatherStore((state) => state.weatherCondition);
  const { authUser } = useGetAuthenticatedUser();

  useEffect(() => {
    console.log("location::", location);
    console.log("weatherCondition::", weatherCondition);
  }, [location, weatherCondition]);

  return (
    <div className="w-full p-6 bg-gray-100 min-h-screen">
      <div className="mb-6">
        <div className="flex flex-col gap-4 w-full mb-4">
          <h1 className="text-3xl font-bold font-sans text-gray-800">
            Dashboard
          </h1>
          <hr className="border-gray-300" />
          <p className="text-gray-500 text-sm">
            View user information, weather data, and current location
          </p>
        </div>
        <div className="mt-4">
          <div className="flex items-center gap-2">
            <span className="font-bold text-lg">Welcome,</span>
            <span className="text-lg text-gray-700">
              {authUser?.data?.user?.name}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Location</h2>
          {location ? (
            <div className="space-y-2">
              <p className="text-gray-600">
                <span className="font-medium">City:</span> {location.name}
              </p>
              <p className="text-gray-600">
                <span className="font-medium">Region:</span> {location.region}
              </p>
              <p className="text-gray-600">
                <span className="font-medium">Country:</span> {location.country}
              </p>
              <p className="text-gray-600">
                <span className="font-medium">Coordinates:</span> {location.lat}
                , {location.lon}
              </p>
              <p className="text-gray-600">
                <span className="font-medium">Timezone:</span> {location.tz_id}
              </p>
            </div>
          ) : (
            <p className="text-gray-500">No location data available</p>
          )}
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Weather</h2>
          {weatherCondition ? (
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <img
                  src={weatherCondition.condition.icon}
                  alt={weatherCondition.condition.text}
                  className="w-12 h-12"
                />
                <p className="text-gray-600">
                  <span className="font-medium">Condition:</span>{" "}
                  {weatherCondition.condition.text}
                </p>
              </div>
              <p className="text-gray-600">
                <span className="font-medium">Temperature:</span>{" "}
                {weatherCondition.temperature}°C
              </p>
              <p className="text-gray-600">
                <span className="font-medium">Humidity:</span>{" "}
                {weatherCondition.humidity}%
              </p>
              <p className="text-gray-600">
                <span className="font-medium">Cloud Cover:</span>{" "}
                {weatherCondition.cloud}%
              </p>
              <p className="text-gray-600">
                <span className="font-medium">Last Updated:</span>{" "}
                {weatherCondition.last_updated}
              </p>
            </div>
          ) : (
            <p className="text-gray-500">No weather data available</p>
          )}
        </div>
      </div>
    </div>
  );
}
