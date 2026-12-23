import { useState, useEffect } from "react";

export function useGeolocation() {
  const [location, setLocation] = useState({
    loading: true,
    latitude: null,
    longitude: null,
    error: null,
  });

  useEffect(() => {
    if (!navigator.geolocation) {
      setLocation((prev) => ({ ...prev, loading: false, error: "Geolocation not supported" }));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation({
          loading: false,
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          error: null,
        });
      },
      (err) => {
        setLocation((prev) => ({ ...prev, loading: false, error: err.message }));
      }
    );
  }, []);

  return location;
}