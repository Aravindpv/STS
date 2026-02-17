import React, { useEffect, useRef } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";

const SESSION_TIMEOUT = 60 * 60 * 1000; // 1 minute

export default function ProtectedRoute() {
  const location = useLocation();
  const expiredRef = useRef(false);
  const hiddenAtRef = useRef(null);

  const token = sessionStorage.getItem("authToken");

  useEffect(() => {
    if (!token) return;

    // Handle tab visibility change
    const handleVisibilityChange = () => {
      if (document.visibilityState === "hidden") {
        // User left the tab → start timer
        hiddenAtRef.current = Date.now();
      }

      if (document.visibilityState === "visible") {
        // User came back to tab
        if (
          hiddenAtRef.current &&
          Date.now() - hiddenAtRef.current > SESSION_TIMEOUT
        ) {
          // ⛔ Session expired while inactive
          sessionStorage.clear();
          window.location.href = "/";
        }

        // Reset
        hiddenAtRef.current = null;
        expiredRef.current = false;
      }
    };

    document.addEventListener(
      "visibilitychange",
      handleVisibilityChange
    );

    return () => {
      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange
      );
    };
  }, [token]);

  // Initial auth check
  if (!token) {
    return (
      <Navigate
        to="/"
        replace
        state={{ from: location }}
      />
    );
  }

  return <Outlet />;
}
