export type Zona = "microcentro" | "periferia" | "sin_barrio";

const MARCAS_DIACRITICAS = /[̀-ͯ]/g;

function normalizar(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(MARCAS_DIACRITICAS, "") // saca acentos: "Camba Cua" -> "camba cua"
    .trim()
    .toLowerCase();
}

// Barrios que cuentan como microcentro (el resto de los barrios conocidos son periferia).
// Definido por el equipo de producto para la ciudad de Corrientes capital.
const BARRIOS_MICROCENTRO = new Set(
  ["Deporte", "La Cruz", "La Rosada", "Camba Cua", "Centro"].map(normalizar),
);

export function clasificarZona(barrio: string | null | undefined): Zona {
  if (!barrio) return "sin_barrio";
  return BARRIOS_MICROCENTRO.has(normalizar(barrio))
    ? "microcentro"
    : "periferia";
}
