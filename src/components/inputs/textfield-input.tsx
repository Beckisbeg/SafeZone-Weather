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
}: ITextFieldProps) {
  const [showPassword, setShowPassword] = useState(false);
  function togglePasswordVisibility() {
    setShowPassword((prev) => !prev);
  }

  return (
    <div className="flex flex-col w-full">
      <div className="flex flex-col w-full gap-2 relative">
        {label && (
          <label
            htmlFor={label}
            className="text-sm font-medium text-gray-300 ml-1"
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
            className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 
                     text-white placeholder-gray-400 transition-all duration-300
                     focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50
                     hover:bg-white/15 backdrop-blur-sm"
          />
          {type === "password" && (
            <span
              className="absolute right-4 top-1/2 transform -translate-y-1/2 cursor-pointer text-gray-400 hover:text-white transition-colors"
              onClick={togglePasswordVisibility}
            >
              {showPassword ? <IoEyeOff size={20} /> : <IoEye size={20} />}
            </span>
          )}
        </div>
      </div>
      {error && (
        <span className="text-sm text-red-400 ml-1 mt-1 flex items-center gap-1">
          <span>⚠</span>
          {error}
        </span>
      )}
    </div>
  );
}
