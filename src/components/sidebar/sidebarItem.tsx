import type { ReactNode } from "react";

export function SidebarItem({
  icon,
  text,
  onClick,
  isActive = false,
}: {
  icon: ReactNode;
  text: string;
  onClick: () => void;
  isActive?: boolean;
}) {
  return (
    <div
      className={`flex items-center gap-3 sm:gap-4 p-3 sm:p-4 rounded-lg sm:rounded-xl cursor-pointer transition-all duration-300 group interactive-element
        ${isActive 
          ? "bg-gradient-to-r from-blue-500/20 to-purple-600/20 text-white border border-blue-500/30 shadow-lg" 
          : "text-gray-300 hover:bg-white/10 hover:text-white hover:border-white/20"
        }
        ${!isActive && "border border-transparent"}
      `}
      onClick={onClick}
    >
      <div className={`p-1.5 sm:p-2 rounded-md sm:rounded-lg transition-all duration-300 ${
        isActive 
          ? "bg-gradient-to-br from-blue-500 to-purple-600 text-white shadow-lg" 
          : "bg-white/10 group-hover:bg-white/20"
      }`}>
        {icon}
      </div>
      <span className="font-medium text-sm sm:text-base truncate">{text}</span>
    </div>
  );
}
