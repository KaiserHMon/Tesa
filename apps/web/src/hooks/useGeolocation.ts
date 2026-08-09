"use client";

import { useState, useCallback } from "react";

interface GeolocationState {
  lat: number | null;
  lng: number | null;
  loading: boolean;
  error: string | null;
}

export function useGeolocation() {
  const [state, setState] = useState<GeolocationState>({
    lat: null,
    lng: null,
    loading: false,
    error: null,
  });

  const requestPosition = useCallback(() => {
    return new Promise<{ lat: number; lng: number }>((resolve, reject) => {
      if (!("geolocation" in navigator)) {
        const errorMsg =
          "La geolocalización no está soportada en este navegador.";
        setState((s) => ({ ...s, loading: false, error: errorMsg }));
        reject(new Error(errorMsg));
        return;
      }

      setState((s) => ({ ...s, loading: true, error: null }));

      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          setState({ lat, lng, loading: false, error: null });
          resolve({ lat, lng });
        },
        (error) => {
          let errorMsg = "Error al obtener ubicación.";
          if (error.code === error.PERMISSION_DENIED) {
            errorMsg =
              "Por favor, otorga permisos de ubicación para reportar un siniestro.";
          }
          setState((s) => ({ ...s, loading: false, error: errorMsg }));
          reject(new Error(errorMsg));
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0,
        },
      );
    });
  }, []);

  return { ...state, requestPosition };
}
