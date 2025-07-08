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
    // Only redirect to login if we're not pending AND not authenticated
    // Add a small delay to account for potential token refresh operations
    const timer = setTimeout(() => {
      if (!isPending && !isAuthenticated) {
        console.log("Authentication failed, redirecting to login");
        toast.error("You are not authenticated", {
          position: "bottom-right",
          type: "error",
        });
        navigate("/login");
      }
    }, 500); // 500ms delay to allow for token refresh

    return () => clearTimeout(timer);
  }, [isAuthenticated, isPending, navigate]);

  // Show loading state while authentication is being verified
  if (isPending) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 neural-pattern">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent mx-auto mb-4"></div>
          <p className="text-gray-400">Verifying authentication...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 neural-pattern">
      <Sidebar />
      <div className="flex-1 responsive-padding md:ml-0 overflow-y-auto min-h-screen">
        <div className="responsive-container">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
