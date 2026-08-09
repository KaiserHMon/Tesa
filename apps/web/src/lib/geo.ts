const RADIO_TIERRA_M = 6371000;

export function haversineMetros(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return RADIO_TIERRA_M * c;
}

// ~0.00068 grados equivalen a ~75 metros de latitud (ver arquitectura del MVP, seccion 5.3).
const GRADOS_POR_75M = 0.00068;

export function bboxAlrededorDe(lat: number, lng: number, radioMetros = 75) {
  const delta = GRADOS_POR_75M * (radioMetros / 75);
  return {
    minLat: lat - delta,
    maxLat: lat + delta,
    minLng: lng - delta,
    maxLng: lng + delta,
  };
}
