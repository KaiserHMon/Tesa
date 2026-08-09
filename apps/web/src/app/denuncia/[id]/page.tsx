"use client";

import { useEffect, useState } from "react";
import { Badge, Button, Spinner } from "@tesa/ui";
import { MapPin, Clock, AlertTriangle, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { fetchDenuncia, votarDenuncia, type Denuncia } from "@/lib/api";

export default function DenunciaDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const [denuncia, setDenuncia] = useState<Denuncia | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [votando, setVotando] = useState(false);
  const [yaVotada, setYaVotada] = useState(false);

  useEffect(() => {
    fetchDenuncia(params.id)
      .then(setDenuncia)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [params.id]);

  const handleConfirmar = async () => {
    setVotando(true);
    const resultado = await votarDenuncia(params.id);
    setVotando(false);

    if (resultado.yaVotada) {
      setYaVotada(true);
      return;
    }
    if (resultado.ok && resultado.denuncia) {
      setDenuncia(resultado.denuncia);
      setYaVotada(true);
    } else if (resultado.error) {
      alert(resultado.error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (error || !denuncia) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3 p-6 text-center">
        <p className="text-slate-600">
          {error ?? "No encontramos esta denuncia."}
        </p>
        <Link href="/feed" className="text-primary text-sm font-medium">
          Volver al feed
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Imagen Header */}
      <div className="relative h-64 w-full">
        <Link
          href="/feed"
          className="absolute top-safe left-4 z-10 p-2 bg-white/80 backdrop-blur-md rounded-full shadow-sm text-slate-800"
        >
          <ArrowLeft size={20} />
        </Link>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={denuncia.imagenUrl}
          alt={denuncia.categoria}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end">
          <Badge
            variant={denuncia.estado === "resuelta" ? "success" : "default"}
            className="bg-white/90 text-primary border-0"
          >
            {denuncia.estado.toUpperCase()}
          </Badge>
          <div className="flex bg-black/40 backdrop-blur-sm rounded-full px-3 py-1 text-white text-xs items-center gap-1">
            <AlertTriangle
              size={14}
              className={
                denuncia.severidad === "alta"
                  ? "text-red-400"
                  : "text-yellow-400"
              }
            />
            Severidad {denuncia.severidad}
          </div>
        </div>
      </div>

      {/* Contenido */}
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-xl font-bold text-slate-900 capitalize mb-1">
            {denuncia.categoria.replace("_", " ")}
          </h1>
          <div className="flex items-center text-xs text-slate-500 gap-1 mb-4">
            <Clock size={14} />
            <span>
              Reportado el {new Date(denuncia.creadoEn).toLocaleString()}
            </span>
          </div>
          <p className="text-slate-700 leading-relaxed text-sm">
            {denuncia.descripcionIa}
          </p>
        </div>

        <div className="flex p-4 bg-slate-100 rounded-xl items-start gap-3">
          <MapPin size={20} className="text-primary shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-slate-800">Ubicación</p>
            <p className="text-xs text-slate-500">
              {denuncia.direccion ??
                `${denuncia.lat.toFixed(5)}, ${denuncia.lng.toFixed(5)}`}
            </p>
          </div>
        </div>

        {/* Acción de confirmar */}
        <div className="pt-4 border-t border-slate-200">
          <p className="text-center text-xs text-slate-500 mb-3">
            {denuncia.confirmaciones} vecinos confirmaron este reporte
          </p>
          <Button
            variant="primary"
            size="lg"
            className="w-full"
            disabled={votando || yaVotada}
            onClick={handleConfirmar}
          >
            {yaVotada
              ? "Ya confirmaste este reporte"
              : votando
                ? "Confirmando..."
                : "Confirmar Siniestro"}
          </Button>
        </div>
      </div>
    </div>
  );
}
