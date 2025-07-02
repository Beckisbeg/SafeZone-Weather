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
  } = props;
  return (
    <button
      className={`${_className} flex  items-center justify-center p-2 rounded-md border cursor-pointer `}
      onClick={onClick}
      type={type}
      disabled={disabled || loading}
    >
      {loading ? (
        <PulseLoader
          color={"#ffffff"}
          loading={loading}
          cssOverride={override}
          size={10}
          aria-label="Loading Spinner"
          data-testid="loader"
        />
      ) : (
        <div
          className={`flex items-center gap-1  ${
            iconFirst && "flex-row-reverse"
          }`}
        >
          <span className={`${textColor}`}>{label}</span>
          {icon && (
            <span className="flex items-center justify-center mr-2">
              {icon}
            </span>
          )}
        </div>
      )}
    </button>
  );
}
