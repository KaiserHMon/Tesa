"use client";

import { useEffect, useMemo, useState } from "react";
import Map, {
  Marker,
  NavigationControl,
  GeolocateControl,
} from "react-map-gl/maplibre";
import "maplibre-gl/dist/maplibre-gl.css";
import { fetchDenuncias, type Denuncia } from "@/lib/api";
import { MapPin } from "lucide-react";
import { useRouter } from "next/navigation";

export function MapBase() {
  const router = useRouter();
  const [denuncias, setDenuncias] = useState<Denuncia[]>([]);

  useEffect(() => {
    fetchDenuncias()
      .then(setDenuncias)
      .catch((err) =>
        console.error("No se pudieron cargar las denuncias:", err),
      );
  }, []);

  // Mapear los colores del pin según el estado
  const getPinColor = (estado: string) => {
    switch (estado) {
      case "resuelta":
        return "#16a34a"; // success
      case "derivada":
        return "#eab308"; // warning
      case "en_curso":
        return "#2563eb"; // primary
      default:
        return "#dc2626"; // danger (nueva)
    }
  };

  const pins = useMemo(
    () =>
      denuncias.map((denuncia) => (
        <Marker
          key={denuncia.id}
          longitude={denuncia.lng}
          latitude={denuncia.lat}
          anchor="bottom"
          onClick={(e) => {
            e.originalEvent.stopPropagation();
            router.push(`/denuncia/${denuncia.id}`);
          }}
        >
          <div className="cursor-pointer hover:scale-125 transition-transform origin-bottom drop-shadow-md">
            <MapPin
              size={36}
              fill={getPinColor(denuncia.estado)}
              color="white"
            />
          </div>
        </Marker>
      )),
    [denuncias, router],
  );

  return (
    <Map
      initialViewState={{
        longitude: -58.8302, // Corrientes (centro mock)
        latitude: -27.4692,
        zoom: 14,
      }}
      style={{ width: "100%", height: "100%" }}
      mapStyle="https://basemaps.cartocdn.com/gl/positron-gl-style/style.json"
    >
      <GeolocateControl position="top-right" />
      <NavigationControl position="top-right" showCompass={false} />
      {pins}
    </Map>
  );
}
