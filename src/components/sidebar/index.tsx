import { SidebarItem } from "./sidebarItem";
import { TbLogout2 } from "react-icons/tb";
import { RiAiGenerate2, RiBrainLine } from "react-icons/ri";
import {
  MdOutlineDashboardCustomize,
  MdOutlineHealthAndSafety,
  MdOutlineRecommend,
} from "react-icons/md";
import { useLocation, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { useAuthContext } from "../../context/auth-context";
import { useQueryClient } from "@tanstack/react-query";
import { keys } from "../../util/keys";

function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const currentPath = location.pathname.split("/").pop();
  const { logout } = useAuthContext();

  function handleNavigation(path: string) {
    navigate(`/weather-health/${path}`);
  }

  useEffect(() => {}, [currentPath]);

  return (
    <div className="flex flex-col items-center relative h-screen w-[280px] glass-nav p-6">
      {/* Logo Section */}
      <div className="flex items-center gap-3 mb-8 p-4 rounded-xl glass-card">
        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
          <RiBrainLine className="text-white text-xl" />
        </div>
        <div>
          <h1 className="text-xl font-bold gradient-text">SafeZone</h1>
          <p className="text-xs text-gray-400">Weather App</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 w-full">
        <ul className="flex flex-col gap-2">
          <li>
            <SidebarItem
              text="Dashboard"
              icon={<MdOutlineDashboardCustomize className="text-lg" />}
              onClick={() => {
                handleNavigation("dashboard");
              }}
              isActive={currentPath === "dashboard"}
            />
          </li>
          <li>
            <SidebarItem
              text="Health Profile"
              icon={<MdOutlineHealthAndSafety className="text-lg" />}
              onClick={() => {
                handleNavigation("health-profile");
              }}
              isActive={currentPath === "health-profile"}
            />
          </li>
          <li>
            <SidebarItem
              text="Recommendations"
              icon={<MdOutlineRecommend className="text-lg" />}
              onClick={() => {
                handleNavigation("recommendations");
              }}
              isActive={currentPath === "recommendations"}
            />
          </li>
          <li>
            <SidebarItem
              text="Check Weather"
              icon={<RiAiGenerate2 className="text-lg" />}
              onClick={() => {
                handleNavigation("check-weather");
              }}
              isActive={currentPath === "check-weather"}
            />
          </li>
        </ul>
      </nav>

      {/* Logout Button */}
      <div
        className="w-full rounded-xl p-4 text-center flex items-center gap-3 justify-center cursor-pointer
                   bg-gradient-to-r from-red-500/20 to-pink-500/20 hover:from-red-500/30 hover:to-pink-500/30
                   border border-red-500/30 transition-all duration-300 group"
        onClick={() => {
          queryClient.invalidateQueries({ queryKey: [keys.GET_USER.key] });
          logout();
        }}
      >
        <TbLogout2 className="text-lg text-red-400 group-hover:text-red-300 transition-colors" />
        <span className="text-red-400 group-hover:text-red-300 transition-colors">Logout</span>
      </div>
    </div>
  );
}

export default Sidebar;
