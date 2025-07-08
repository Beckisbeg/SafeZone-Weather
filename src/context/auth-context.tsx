import React, { createContext, useContext, type ReactNode } from "react";
import useAuth from "../hooks/useAuth";
import type { UseMutationResult } from "@tanstack/react-query";
import type { AxiosResponse } from "axios";

interface UsersProviderProps {
  children: ReactNode;
}

interface AuthContextType {
  useLogin: () => UseMutationResult<
    AxiosResponse<any, any>,
    Error,
    { email: string; password: string },
    unknown
  >;
  useRegister: () => UseMutationResult<
    AxiosResponse<any, any>,
    Error,
    { email: string; password: string; name: string; location: any },
    unknown
  >;
  useGetAuthenticatedUser: () => {
    isPending: boolean;
    authUser: any;
    isAuthenticated: boolean;
  };
  setTokens: (accessToken: string, refreshToken?: string) => void;
  clearTokens: () => void;
  accessToken: string | null;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthContextProvider: React.FC<UsersProviderProps> = ({
  children,
}) => {
  const authData = useAuth();

  return (
    <AuthContext.Provider value={authData}>{children}</AuthContext.Provider>
  );
};

export const useAuthContext = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuthContext must be used within an AuthContextProvider"
    );
  }

  return context;
};
