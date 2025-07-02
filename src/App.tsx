import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import "./App.css";
import { AuthContextProvider } from "./context/auth-context";
import { LoadingProvider } from "./context/LoadingContext";
import AppRoutes from "./routes";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

function App() {
  const queryClient = new QueryClient();
  return (
    <AuthContextProvider>
      <QueryClientProvider client={queryClient}>
        <LoadingProvider>
          <AppRoutes />
          <ToastContainer />
        </LoadingProvider>
      </QueryClientProvider>
    </AuthContextProvider>
  );
}

export default App;
