import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import { BrowserRouter as Router } from "react-router-dom";

createRoot(document.getElementById("root")!).render(
  // Temporarily disable StrictMode to prevent double execution in development
  // Re-enable for production builds
  import.meta.env.PROD ? (
    <StrictMode>
      <Router>
        <App />
      </Router>
    </StrictMode>
  ) : (
    <Router>
      <App />
    </Router>
  )
);
