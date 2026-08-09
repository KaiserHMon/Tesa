import { MapBase } from "@/components/MapBase";

export default function Home() {
  return (
    <div className="relative w-full h-[calc(100vh-64px)] bg-slate-100 flex flex-col items-center justify-center overflow-hidden">
      <MapBase />

      {/* Banner flotante superior (branding simple) */}
      <div className="absolute top-safe left-1/2 -translate-x-1/2 mt-4 z-10 pointer-events-none">
        <div className="bg-white/90 backdrop-blur-md px-4 py-2 rounded-full shadow-lg border border-slate-100 flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
          <h1 className="text-sm font-bold text-slate-800 tracking-tight">
            Tesa Ciudad
          </h1>
        </div>
      </div>
    </div>
  );
}
