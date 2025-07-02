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
    <div className="flex items-start">
      <Sidebar />
      <div className="p-2 bg-white w-full h-full">
        <Outlet />
      </div>
    </div>
  );
}
