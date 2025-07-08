import type { CSSProperties } from "react";
import { PulseLoader } from "react-spinners";

interface IButtonProps {
  label: string;
  onClick?: () => void;
  disabled?: boolean;
  type?: "button" | "submit" | "reset";
  _className?: string;
  icon?: React.ReactNode;
  loading?: boolean;
  iconFirst?: boolean;
  textColor?: string;
  size?: "sm" | "md" | "lg";
  fullWidth?: boolean;
}

const override: CSSProperties = {
  display: "block",
  margin: "0 auto",
  borderColor: "white",
};

export default function Button(props: IButtonProps) {
  const {
    label,
    onClick,
    disabled,
    type = "button",
    _className,
    icon,
    loading,
    iconFirst,
    textColor = "text-white",
    size = "md",
    fullWidth = false,
  } = props;

  const sizeClasses = {
    sm: "px-3 py-2 text-xs sm:text-sm",
    md: "px-4 py-2 sm:px-6 sm:py-3 text-sm sm:text-base",
    lg: "px-6 py-3 sm:px-8 sm:py-4 text-base sm:text-lg",
  };

  const baseClasses = `
    ${sizeClasses[size]}
    ${fullWidth ? "w-full" : ""}
    flex items-center justify-center gap-2
    rounded-lg sm:rounded-xl
    border cursor-pointer 
    transition-all duration-300 
    hover:scale-105 active:scale-95
    focus:outline-none focus:ring-2 focus:ring-blue-500/50
    interactive-element
    ${_className}
  `;

  return (
    <button
      className={baseClasses}
      onClick={onClick}
      type={type}
      disabled={disabled || loading}
    >
      {loading ? (
        <PulseLoader
          color={"#ffffff"}
          loading={loading}
          cssOverride={override}
          size={size === "sm" ? 8 : size === "lg" ? 12 : 10}
          aria-label="Loading Spinner"
          data-testid="loader"
        />
      ) : (
        <div
          className={`flex items-center gap-2 ${
            iconFirst ? "flex-row-reverse" : ""
          }`}
        >
          <span className={`${textColor} font-medium`}>{label}</span>
          {icon && (
            <span className="flex items-center justify-center">
              {icon}
            </span>
          )}
        </div>
      )}
    </button>
  );
}
