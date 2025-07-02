import React, {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";

interface LoadingContextType {
  showLoading: (message?: string) => void;
  hideLoading: () => void;
}

const LoadingContext = createContext<LoadingContextType | undefined>(undefined);

// props for the LoadingProvider
interface LoadingProviderProps {
  children: ReactNode;
}

// Loading provider component
export const LoadingProvider: React.FC<LoadingProviderProps> = ({
  children,
}) => {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [message, setMessage] = useState<string>("");

  // Function to show loader with a message
  const showLoading = (msg: string = "Loading..."): void => {
    setMessage(msg);
    setIsLoading(true);
  };

  // Function to hide loader
  const hideLoading = (): void => {
    setIsLoading(false);
    setMessage("");
  };

  const contextValue: LoadingContextType = { showLoading, hideLoading };

  return (
    <LoadingContext.Provider value={contextValue}>
      {children}
      {isLoading && (
        <div className="fixed inset-0 bg-black/30 bg-opacity-50 backdrop-blur-xs flex items-center justify-center z-50">
          <div className=" p-6 rounded-lg flex flex-col items-center gap-4">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent"></div>
            <p className="text-lg font-medium text-blue-500">{message}</p>
          </div>
        </div>
      )}
    </LoadingContext.Provider>
  );
};

// Custom hook to use loading context
export const useLoading = (): LoadingContextType => {
  const context = useContext(LoadingContext);
  if (context === undefined) {
    throw new Error("useLoading must be used within a LoadingProvider");
  }
  return context;
};
