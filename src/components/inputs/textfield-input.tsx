import { useState } from "react";
import { IoEye, IoEyeOff } from "react-icons/io5";

interface ITextFieldProps {
  label?: string;
  placeholder: string;
  type: string;
  value: string;
  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  handleBlur?: {
    (e: React.FocusEvent<any, Element>): void;
    <T = any>(fieldOrEvent: T): T extends string ? (e: any) => void : void;
  };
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
      <div className="flex flex-col w-full p-2 gap-2 relative">
        {label && (
          <label
            htmlFor={label}
            className="text-md text-text-primary font-family-main"
          >
            {label}
          </label>
        )}
        <input
          id={label}
          type={showPassword ? "text" : type}
          value={value}
          name={name}
          onChange={onChange}
          onBlur={handleBlur}
          placeholder={placeholder}
          required={required}
          className={
            "w-full border px-2 py-3 text-text-primary rounded-md  border-gray-400 bg-white focus:outline-none focus:ring-2 focus:ring-surface-background focus:border-transparent placeholder:text-gray-400"
          }
        />
        {type === "password" && (
          <span
            className="absolute right-5 bottom-5 transform  cursor-pointer"
            onClick={togglePasswordVisibility}
          >
            {showPassword ? <IoEyeOff color="gray" /> : <IoEye color="gray" />}
          </span>
        )}
      </div>
      {error && <span className="text-sm text-error pl-2">{error}</span>}
    </div>
  );
}
