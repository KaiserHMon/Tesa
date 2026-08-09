"use client";

import { useState, useRef } from "react";
import { Camera, Loader2, MapPin, CheckCircle, XCircle } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { Button } from "@tesa/ui";
import { useGeolocation } from "@/hooks/useGeolocation";
import { crearDenuncia } from "@/lib/api";

export function Fab() {
  const pathname = usePathname();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { requestPosition, loading: gpsLoading } = useGeolocation();
  const [isProcessing, setIsProcessing] = useState(false);
  const [toast, setToast] = useState<{
    message: string;
    tone: "success" | "error";
  } | null>(null);

  // Ocultar en panel admin
  if (pathname?.startsWith("/admin")) return null;

  const showToast = (
    message: string,
    tone: "success" | "error" = "success",
  ) => {
    setToast({ message, tone });
    setTimeout(() => setToast(null), 5000);
  };

  const handleCapture = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessing(true);

    try {
      // 1. Obtener latitud/longitud
      const coords = await requestPosition();

      // 2. Enviar a la API y esperar el resultado de moderación/deduplicación IA
      const resultado = await crearDenuncia({
        imagen: file,
        lat: coords.lat,
        lng: coords.lng,
      });

      switch (resultado.status) {
        case "creada":
          showToast("¡Gracias por reportar! Tu denuncia ya está publicada.");
          router.push(`/denuncia/${resultado.denuncia.id}`);
          break;
        case "duplicada":
          showToast(
            "Alguien ya reportó esto. Sumamos tu confirmación al reporte existente.",
          );
          router.push(`/denuncia/${resultado.denuncia.id}`);
          break;
        case "rechazada":
          showToast(`No pudimos publicar la foto: ${resultado.error}`, "error");
          break;
        case "error":
          showToast(resultado.error, "error");
          break;
      }
    } catch (error: any) {
      showToast(error.message ?? "Ocurrió un error inesperado", "error");
    } finally {
      // Reinicio de Interfaz
      setIsProcessing(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  return (
    <>
      {/* Toast de resultado */}
      {toast && (
        <div className="fixed top-safe mt-4 left-1/2 -translate-x-1/2 z-[100] w-11/12 max-w-sm animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="bg-slate-900/95 backdrop-blur-md text-white p-4 rounded-2xl shadow-2xl flex items-start gap-3 border border-slate-800">
            {toast.tone === "success" ? (
              <CheckCircle className="text-success shrink-0 mt-0.5" size={20} />
            ) : (
              <XCircle className="text-danger shrink-0 mt-0.5" size={20} />
            )}
            <p className="text-sm font-medium leading-relaxed">
              {toast.message}
            </p>
          </div>
        </div>
      )}

      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[60]">
        <input
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          ref={fileInputRef}
          onChange={handleCapture}
        />

        <Button
          variant="fab"
          size="icon"
          className="w-16 h-16 rounded-full bg-primary flex items-center justify-center shadow-primary/40 shadow-xl border-4 border-white overflow-hidden relative"
          disabled={isProcessing || gpsLoading}
          onClick={() => fileInputRef.current?.click()}
        >
          {isProcessing || gpsLoading ? (
            <div className="flex flex-col items-center justify-center gap-1">
              <Loader2 size={24} className="text-white animate-spin" />
              {gpsLoading && (
                <MapPin size={10} className="text-white absolute bottom-2" />
              )}
            </div>
          ) : (
            <Camera size={28} className="text-white" />
          )}
        </Button>
      </div>
    </>
  );
}
