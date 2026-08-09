// Se obtiene desde las variables de entorno en producción.
const ADMIN_TOKEN = process.env.ADMIN_TOKEN;

export function tieneTokenAdminValido(request: Request): boolean {
  const token = request.headers.get("x-admin-token");
  if (!ADMIN_TOKEN) return false;
  return token === ADMIN_TOKEN;
}
