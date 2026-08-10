/**
 * Lógica de Priorización Automática para denuncias.
 * Calcula un puntaje numérico combinando la severidad visual, los votos y la antigüedad.
 */

export interface DatosPrioridad {
  severidad: string;
  confirmaciones: number;
  creadoEn: Date | string;
}

export function calcularPrioridad(
  denuncia: DatosPrioridad,
  fechaReferencia: Date = new Date(),
): number {
  // 1. Severidad visual (Baja = 10, Media = 20, Alta = 30)
  let puntosSeveridad = 10;
  const severidadNorm = denuncia.severidad.toLowerCase();
  if (severidadNorm === "media") {
    puntosSeveridad = 20;
  } else if (severidadNorm === "alta") {
    puntosSeveridad = 30;
  }

  // 2. Volumen de votos acumulados (2 puntos por voto/confirmación)
  const puntosVotos = denuncia.confirmaciones * 2;

  // 3. Antigüedad en horas (0.5 puntos por hora transcurrida)
  const fechaCreacion = new Date(denuncia.creadoEn);
  const diferenciaMs = fechaReferencia.getTime() - fechaCreacion.getTime();
  const diferenciaHoras = Math.max(0, diferenciaMs / (1000 * 60 * 60));
  const puntosAntiguedad = diferenciaHoras * 0.5;

  return puntosSeveridad + puntosVotos + puntosAntiguedad;
}

/**
 * Determina una categoría de prioridad cualitativa basada en el puntaje
 */
export function obtenerCategoriaPrioridad(
  score: number,
): "baja" | "media" | "alta" {
  if (score >= 40) return "alta";
  if (score >= 20) return "media";
  return "baja";
}
