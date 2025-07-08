import { SidebarItem } from "./sidebarItem";
import { TbLogout2 } from "react-icons/tb";
import { RiAiGenerate2, RiBrainLine } from "react-icons/ri";
import {
  MdOutlineDashboardCustomize,
  MdOutlineHealthAndSafety,
  MdOutlineRecommend,
  MdAddLocation,
  MdMenu,
  MdClose,
} from "react-icons/md";
import { useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { useAuthContext } from "../../context/auth-context";
import { useQueryClient } from "@tanstack/react-query";
import { keys } from "../../util/keys";

function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const currentPath = location.pathname.split("/").pop();
  const { logout } = useAuthContext();
  const [isOpen, setIsOpen] = useState(false);

  function handleNavigation(path: string) {
    navigate(`/weather-health/${path}`);
    setIsOpen(false); // Close mobile menu after navigation
  }

  useEffect(() => {}, [currentPath]);

  const toggleSidebar = () => {
    setIsOpen(!isOpen);
  };

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        onClick={toggleSidebar}
        className="md:hidden fixed top-2 left-2 z-50 p-2 rounded-xl glass-card text-white hover:bg-white/20 transition-all duration-300"
      >
        {isOpen ? <MdClose className="text-xl" /> : <MdMenu className="text-xl" />}
      </button>

      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="md:hidden fixed inset-0 bg-black/50 z-40"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`
        fixed md:sticky top-0 left-0 z-40 h-screen 
        w-[280px] md:w-[280px] lg:w-[320px]
        glass-nav responsive-padding
        transform transition-transform duration-300 ease-in-out
        ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        flex flex-col
      `}>
        {/* Logo Section */}
        <div className="flex items-center gap-3 mb-6 sm:mb-8 p-3 sm:p-4 rounded-xl glass-card mt-16 md:mt-0">
          <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
            <RiBrainLine className="text-white text-lg sm:text-xl" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-bold gradient-text">SafeZone</h1>
            <p className="text-xs text-gray-400">Weather App</p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1">
          <ul className="flex flex-col gap-1 sm:gap-2">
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
                text="Generate Recommendation"
                icon={<MdAddLocation className="text-lg" />}
                onClick={() => {
                  handleNavigation("generate-recommendation");
                }}
                isActive={currentPath === "generate-recommendation"}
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
          className="w-full rounded-xl p-3 sm:p-4 text-center flex items-center gap-3 justify-center cursor-pointer bg-gradient-to-r from-red-500/20 to-pink-500/20 hover:from-red-500/30 hover:to-pink-500/30 border border-red-500/30 transition-all duration-300 hover:scale-105"
          onClick={() => {
            queryClient.removeQueries({ queryKey: [keys.getUser] });
            logout();
            navigate("/login");
          }}
        >
          <TbLogout2 className="text-lg sm:text-xl text-red-400" />
          <span className="text-red-400 font-medium text-sm sm:text-base">Logout</span>
        </div>
      </div>
    </>
  );
}

export default Sidebar;
