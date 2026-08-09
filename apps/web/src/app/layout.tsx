import type { Metadata } from "next";
import "./globals.css";
import { BottomNav } from "@/components/layout/BottomNav";
import { Fab } from "@/components/layout/Fab";

export const metadata: Metadata = {
  title: "Tesa - Denuncias Ciudadanas",
  description: "Plataforma de reportes urbanos",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body className="antialiased min-h-screen bg-background pb-20">
        <main>{children}</main>
        <Fab />
        <BottomNav />
      </body>
    </html>
  );
}
