"use client";

import { Map, List } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { clsx } from "clsx";

export function BottomNav() {
  const pathname = usePathname();
  // No mostrar en /admin
  if (pathname?.startsWith("/admin")) return null;

  const isActive = (path: string) => pathname === path;

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 h-16 bg-white/80 backdrop-blur-md border-t border-slate-200 shadow-lg flex justify-around items-center px-4 pb-safe-area-bottom">
      <Link
        href="/"
        className={clsx(
          "flex flex-col items-center justify-center w-full h-full space-y-1 transition-colors",
          isActive("/")
            ? "text-primary"
            : "text-slate-500 hover:text-slate-800",
        )}
      >
        <Map size={24} strokeWidth={isActive("/") ? 2.5 : 2} />
        <span className="text-[10px] font-medium">Mapa</span>
      </Link>

      {/* Espacio en el centro para el FAB (Floating Action Button) */}
      <div className="w-20" aria-hidden="true" />

      <Link
        href="/feed"
        className={clsx(
          "flex flex-col items-center justify-center w-full h-full space-y-1 transition-colors",
          isActive("/feed")
            ? "text-primary"
            : "text-slate-500 hover:text-slate-800",
        )}
      >
        <List size={24} strokeWidth={isActive("/feed") ? 2.5 : 2} />
        <span className="text-[10px] font-medium">Feed</span>
      </Link>
    </nav>
  );
}
