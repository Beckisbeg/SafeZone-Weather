import { useEffect } from "react";
import { useAuthContext } from "../../context/auth-context";
import { Outlet, useNavigate } from "react-router-dom";
import Sidebar from "../../components/sidebar";
import { toast } from "react-toastify";

export default function DashboardLayout() {
  const { useGetAuthenticatedUser } = useAuthContext();
  const { isAuthenticated, isPending } = useGetAuthenticatedUser();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isPending && !isAuthenticated) {
      toast.error("You are not authenticated", {
        position: "bottom-right",
        type: "error",
      });
      navigate("/login");
    }
  }, [isAuthenticated, isPending, navigate]);

  return (
    <div className="flex items-start min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 neural-pattern">
      <Sidebar />
      <div className="flex-1 p-8 overflow-y-auto">
        <Outlet />
      </div>
    </div>
  );
}
