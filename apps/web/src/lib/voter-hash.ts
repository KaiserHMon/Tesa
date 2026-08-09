import { createHash } from "crypto";

// El voter_hash combina un id de dispositivo generado en el cliente (localStorage)
// con un hash de la IP, para desalentar (no impedir) votos repetidos sin exigir cuentas.
// Ver plataforma-denuncias-mvp.md seccion 8.1: no es infalible y se asume conscientemente.
export function calcularVoterHash(deviceId: string, ip: string): string {
  return createHash("sha256").update(`${deviceId}:${ip}`).digest("hex");
}

export function obtenerIpCliente(request: Request): string {
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) return forwardedFor.split(",")[0].trim();
  return request.headers.get("x-real-ip") ?? "desconocida";
}
