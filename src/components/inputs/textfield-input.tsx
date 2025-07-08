import { useState } from "react";
import { IoEye, IoEyeOff } from "react-icons/io5";

interface ITextFieldProps {
  label?: string;
  placeholder: string;
  type: string;
  value: string;
  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  handleBlur?: (e: React.FocusEvent<HTMLInputElement>) => void;
  error?: string;
  name: string;
  required?: boolean;
  size?: "sm" | "md" | "lg";
  fullWidth?: boolean;
}

export function TextField({
  label,
  placeholder,
  type,
  value,
  name,
  onChange,
  error,
  required,
  handleBlur,
  size = "md",
  fullWidth = true,
}: ITextFieldProps) {
  const [showPassword, setShowPassword] = useState(false);
  
  function togglePasswordVisibility() {
    setShowPassword((prev) => !prev);
  }

  const sizeClasses = {
    sm: "px-3 py-2 text-sm",
    md: "px-4 py-3 text-sm sm:text-base",
    lg: "px-6 py-4 text-base sm:text-lg",
  };

  return (
    <div className={`flex flex-col ${fullWidth ? "w-full" : ""}`}>
      <div className="flex flex-col gap-2 relative">
        {label && (
          <label
            htmlFor={label}
            className="text-sm sm:text-base font-medium text-gray-300 ml-1"
          >
            {label}
          </label>
        )}
        <div className="relative">
          <input
            id={label}
            type={showPassword ? "text" : type}
            value={value}
            name={name}
            onChange={onChange}
            onBlur={handleBlur}
            placeholder={placeholder}
            required={required}
            className={`
              w-full ${sizeClasses[size]}
              rounded-lg sm:rounded-xl 
              bg-white/10 border border-white/20 
              text-white placeholder-gray-400 
              transition-all duration-300
              focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50
              hover:bg-white/15 backdrop-blur-sm
              interactive-element
              ${error ? "border-red-500/50 focus:border-red-500 focus:ring-red-500/50" : ""}
            `}
          />
          {type === "password" && (
            <button
              type="button"
              className="absolute right-3 sm:right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-white transition-colors interactive-element"
              onClick={togglePasswordVisibility}
            >
              {showPassword ? <IoEyeOff size={18} /> : <IoEye size={18} />}
            </button>
          )}
        </div>
      </div>
      {error && (
        <span className="text-xs sm:text-sm text-red-400 ml-1 mt-1 flex items-center gap-1">
          <span>⚠</span>
          {error}
        </span>
      )}
    </div>
  );
}
