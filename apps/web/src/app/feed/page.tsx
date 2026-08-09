"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, CardContent, Badge, Spinner } from "@tesa/ui";
import { MapPin, Clock } from "lucide-react";
import { fetchDenuncias, type Denuncia } from "@/lib/api";

export default function FeedPage() {
  const [denuncias, setDenuncias] = useState<Denuncia[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchDenuncias({ orden: "confirmaciones" })
      .then(setDenuncias)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-background p-4">
      <header className="mb-6 pt-4">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Siniestros Activos
        </h1>
        <p className="text-sm text-slate-500">
          Reportes de la comunidad en tu zona
        </p>
      </header>

      {loading && (
        <div className="flex justify-center py-16">
          <Spinner />
        </div>
      )}

      {!loading && error && (
        <p className="text-center text-sm text-danger py-16">{error}</p>
      )}

      {!loading && !error && denuncias.length === 0 && (
        <p className="text-center text-sm text-slate-500 py-16">
          Todavía no hay denuncias reportadas.
        </p>
      )}

      <div className="space-y-4">
        {denuncias.map((denuncia) => (
          <Link key={denuncia.id} href={`/denuncia/${denuncia.id}`}>
            <Card className="hover:shadow-md transition-shadow cursor-pointer">
              <CardContent className="p-0">
                <div className="h-40 w-full overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={denuncia.imagenUrl}
                    alt={denuncia.categoria}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-4 space-y-2">
                  <div className="flex justify-between items-start">
                    <Badge
                      variant={
                        denuncia.estado === "resuelta" ? "success" : "default"
                      }
                    >
                      {denuncia.estado.toUpperCase()}
                    </Badge>
                    <span className="text-xs font-medium text-slate-500 flex items-center gap-1">
                      <Clock size={12} />
                      {new Date(denuncia.creadoEn).toLocaleDateString()}
                    </span>
                  </div>

                  <p className="text-sm font-medium text-slate-800 line-clamp-2">
                    {denuncia.descripcionIa}
                  </p>

                  <div className="flex items-center text-xs text-slate-500 gap-1 mt-2">
                    <MapPin size={14} className="text-primary" />
                    <span className="truncate">
                      {denuncia.direccion ?? "Ubicación sin geocodificar"}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
