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
    <div className="w-full  p-6 bg-white h-screen">
      <div className=" mb-6">
        <div className="flex flex-col gap-4 w-full mb-4">
          <h1 className="text-2xl font-semi font-family-main text-gray-800">
            Dashboard
          </h1>
          <hr className="border-gray-300" />
          <p className="text-gray-500 text-sm">
            View user information, weather data and current location
          </p>
        </div>
        <div className="mt-8">
          <div className="flex items-center gap-2">
            <span className="font-bold text-lg">Welcome,</span>{" "}
            <span>{authUser?.data?.user?.name}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
