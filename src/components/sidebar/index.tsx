import { SidebarItem } from "./sidebarItem";
import { TbLogout2 } from "react-icons/tb";
import { RiAiGenerate2 } from "react-icons/ri";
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
    <div className="flex flex-col items-center relative text-main h-screen w-[220px] bg-secondary-background p-2">
      <span className="m-2">Logo</span>
      <nav className="mt-12">
        <ul className="flex flex-col gap-7">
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
              text="Check weather"
              icon={<RiAiGenerate2 className="text-lg" />}
              onClick={() => {
                handleNavigation("check-weather");
              }}
              isActive={currentPath === "check-weather"}
            />
          </li>
        </ul>
      </nav>
      <div
        className="absolute bottom-4 w-[80%] rounded-lg p-2 text-center flex items-center gap-2 justify-center cursor-pointer bg-red-700/70  text-main"
        onClick={() => {
          queryClient.invalidateQueries({ queryKey: [keys.GET_USER.key] });
          logout();
        }}
      >
        <TbLogout2 className="text-lg" />
        <span>Logout</span>
      </div>
    </div>
  );
}

export default Sidebar;
