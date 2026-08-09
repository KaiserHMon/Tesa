"use client";

import { useEffect, useState } from "react";
import { Badge, Card, CardContent, CardHeader, Spinner } from "@tesa/ui";
import { MapPin, Clock, ShieldCheck } from "lucide-react";
import {
  fetchAdminDenuncias,
  actualizarEstadoDenuncia,
  getAdminToken,
  type DenunciaAdmin,
  type Estado,
} from "@/lib/api";

export default function AdminDashboardPage() {
  const [token, setToken] = useState<string | null>(null);
  const [denuncias, setDenuncias] = useState<DenunciaAdmin[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    const adminToken = getAdminToken();
    setToken(adminToken);
    if (!adminToken) {
      setError("Falta el token de administrador. Agregá ?token=xxx a la URL.");
      setLoading(false);
      return;
    }
    fetchAdminDenuncias(adminToken)
      .then(setDenuncias)
      .catch((err) =>
        setError(
          err.message === "UNAUTHORIZED"
            ? "Token de administrador inválido."
            : err.message,
        ),
      )
      .finally(() => setLoading(false));
  }, []);

  const handleEstadoChange = async (id: string, estado: Estado) => {
    if (!token) return;
    setUpdatingId(id);
    try {
      const actualizada = await actualizarEstadoDenuncia(id, estado, token);
      setDenuncias((prev) =>
        prev.map((d) => (d.id === id ? { ...d, ...actualizada } : d)),
      );
    } catch (err) {
      alert((err as Error).message);
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <header className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-slate-900 flex items-center gap-2">
            <ShieldCheck className="text-primary" size={32} />
            Centro de Moderación
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Gestión y derivación de siniestros urbanos
          </p>
        </div>
        <Badge variant="neutral">Modo Prueba (Fase 1)</Badge>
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
          No hay denuncias todavía.
        </p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {denuncias.map((denuncia) => (
          <Card key={denuncia.id} className="flex flex-col">
            <div className="h-48 relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={denuncia.imagenUrl}
                alt={denuncia.categoria}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-2 right-2">
                <Badge
                  variant={denuncia.estado === "nueva" ? "default" : "warning"}
                >
                  {denuncia.estado.toUpperCase()}
                </Badge>
              </div>
            </div>

            <CardHeader className="pb-2">
              <h3 className="font-bold text-lg capitalize">
                {denuncia.categoria.replace("_", " ")}
              </h3>
              <div className="text-xs text-slate-500 flex items-center gap-1">
                <MapPin size={12} /> {denuncia.direccion ?? "Sin dirección"}
              </div>
            </CardHeader>

            <CardContent className="flex-1 flex flex-col justify-between">
              <p className="text-sm text-slate-600 line-clamp-3 mb-4">
                {denuncia.descripcionIa}
              </p>

              <div className="space-y-3 mt-auto">
                <div className="flex justify-between items-center text-xs text-slate-500 border-t border-slate-100 pt-3">
                  <span className="flex items-center gap-1">
                    <Clock size={12} />{" "}
                    {new Date(denuncia.creadoEn).toLocaleDateString()}
                  </span>
                  <span>{denuncia.confirmaciones} confirmaciones</span>
                </div>

                <select
                  className="w-full text-sm border-slate-200 rounded-lg shadow-sm focus:ring-primary focus:border-primary disabled:opacity-50"
                  value={denuncia.estado}
                  disabled={updatingId === denuncia.id}
                  onChange={(e) =>
                    handleEstadoChange(denuncia.id, e.target.value as Estado)
                  }
                >
                  <option value="nueva" disabled={denuncia.estado !== "nueva"}>
                    Nueva
                  </option>
                  <option
                    value="derivada"
                    disabled={denuncia.estado === "resuelta"}
                  >
                    Derivar a cuadrilla
                  </option>
                  <option
                    value="en_curso"
                    disabled={denuncia.estado === "resuelta"}
                  >
                    Marcar En Curso
                  </option>
                  <option value="resuelta">Cerrar (Resuelta)</option>
                </select>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
