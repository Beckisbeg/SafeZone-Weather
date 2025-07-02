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
      className={`flex items-center gap-2  hover:text-accent cursor-pointer  ${
        isActive ? "text-accent " : "text-white"
      }`}
      onClick={onClick}
    >
      <div className="flex items-center gap-4 cursor-pointer">
        {icon}
        <span>{text}</span>
      </div>
    </div>
  );
}
