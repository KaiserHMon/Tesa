export type Categoria =
  | "bache"
  | "arbol_caido"
  | "auto_abandonado"
  | "alumbrado"
  | "residuos"
  | "otro";
export type Estado = "nueva" | "derivada" | "en_curso" | "resuelta";
export type Severidad = "baja" | "media" | "alta";

export interface Denuncia {
  id: string;
  categoria: Categoria;
  descripcion_ia: string;
  imagen_url: string;
  lat: number;
  lng: number;
  direccion: string;
  estado: Estado;
  severidad: Severidad;
  confirmaciones: number;
  creado_en: string;
}

export const mockDenuncias: Denuncia[] = [
  {
    id: "d1",
    categoria: "bache",
    descripcion_ia:
      "Bache profundo de aproximadamente 1 metro sobre calzada asfáltica. Representa riesgo para motociclistas.",
    imagen_url:
      "https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&q=80&w=800",
    lat: -27.4692,
    lng: -58.8302,
    direccion: "San Juan 1024, Corrientes",
    estado: "nueva",
    severidad: "alta",
    confirmaciones: 12,
    creado_en: "2026-08-01T10:30:00Z",
  },
  {
    id: "d2",
    categoria: "arbol_caido",
    descripcion_ia:
      "Rama de gran porte caída sobre la vereda obstruyendo el paso peatonal.",
    imagen_url:
      "https://images.unsplash.com/photo-1562206775-6e3e571c4c11?auto=format&fit=crop&q=80&w=800",
    lat: -27.4675,
    lng: -58.832,
    direccion: "Mendoza 850, Corrientes",
    estado: "derivada",
    severidad: "media",
    confirmaciones: 5,
    creado_en: "2026-07-31T15:20:00Z",
  },
  {
    id: "d3",
    categoria: "residuos",
    descripcion_ia:
      "Acumulación de bolsas de basura fuera del contenedor, posible microbasural.",
    imagen_url:
      "https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&q=80&w=800",
    lat: -27.471,
    lng: -58.8285,
    direccion: "Av. 3 de Abril 1200, Corrientes",
    estado: "en_curso",
    severidad: "baja",
    confirmaciones: 2,
    creado_en: "2026-07-30T09:15:00Z",
  },
];
