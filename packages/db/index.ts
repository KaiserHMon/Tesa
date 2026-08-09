import { PrismaClient } from "@prisma/client";

declare global {
  // eslint-disable-next-line no-var
  var prisma: PrismaClient | undefined;
}

export const db = global.prisma || new PrismaClient();

if (process.env.NODE_ENV !== "production") global.prisma = db;

export * from "@prisma/client";

// Mocking enums locally to maintain TypeScript compatibility with SQLite
export enum Categoria {
  bache = "bache",
  arbol_caido = "arbol_caido",
  auto_abandonado = "auto_abandonado",
  alumbrado = "alumbrado",
  residuos = "residuos",
  otro = "otro",
}

export enum EstadoDenuncia {
  nueva = "nueva",
  derivada = "derivada",
  en_curso = "en_curso",
  resuelta = "resuelta",
}

export enum Severidad {
  baja = "baja",
  media = "media",
  alta = "alta",
}

export enum ResultadoModeracion {
  aprobada = "aprobada",
  rechazada = "rechazada",
  duplicada = "duplicada",
}
