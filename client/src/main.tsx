import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { AuthProvider } from "./auth/AuthContext";
import AuthGate from "./components/AuthGate";
import ErrorBoundary from "./components/ErrorBoundary";
import Toaster from "./components/Toaster";
import "@fontsource-variable/heebo";
import "./index.css";
import { applyStoredTheme } from "./lib/theme";

// Before first paint, so there is no light flash for dark-mode users.
applyStoredTheme();

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <ErrorBoundary>
      <AuthProvider>
        <AuthGate>
          <App />
        </AuthGate>
        {/* Outside the gate so "session expired" still shows on the login screen. */}
        <Toaster />
      </AuthProvider>
    </ErrorBoundary>
  </React.StrictMode>
);
