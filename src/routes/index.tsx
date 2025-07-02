import { Navigate, Route, Routes } from "react-router-dom";
import Login from "../pages/login";
import Signup from "../pages/signup";
import DashboardLayout from "../pages/dashboard-layout";
import Dashboard from "../pages/dashboard";
import HealthProfile from "../pages/health-profile";
import CheckWeather from "../pages/check-weather";
import Recommendations from "../pages/recommendations";

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/weather-health" element={<DashboardLayout />}>
        <Route index element={<Navigate to={`/dashboard`} replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="health-profile" element={<HealthProfile />} />
        <Route path="recommendations" element={<Recommendations />} />
        <Route path="check-weather" element={<CheckWeather />} />
      </Route>
    </Routes>
  );
}

export default AppRoutes;
