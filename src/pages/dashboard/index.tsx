import { useEffect } from "react";
import { useAuthContext } from "../../context/auth-context";
import { useGetDashboardData } from "../../hooks/useDashboard";

export default function Dashboard() {
  const { useGetAuthenticatedUser } = useAuthContext();
  const { isAuthenticated } = useGetAuthenticatedUser();
  const { data: dashboardData } = useGetDashboardData(isAuthenticated);

  useEffect(() => {
    console.log(dashboardData, "dashboard data");
  }, [dashboardData]);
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
      </div>
    </div>
  );
}
