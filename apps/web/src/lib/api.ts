// Cliente para la API de denuncias (Next.js Route Handlers en apps/web/src/app/api).
// Ver plataforma-denuncias-mvp.md seccion 8 para el contrato de cada endpoint.

export type Categoria =
  | "bache"
  | "arbol_caido"
  | "auto_abandonado"
  | "alumbrado"
  | "residuos"
  | "otro";
export type Estado = "nueva" | "derivada" | "en_curso" | "resuelta";
export type Severidad = "baja" | "media" | "alta";
export type Zona = "microcentro" | "periferia" | "sin_barrio";

export interface Denuncia {
  id: string;
  categoria: Categoria;
  descripcionIa: string;
  imagenUrl: string;
  lat: number;
  lng: number;
  direccion: string | null;
  barrio: string | null;
  estado: Estado;
  severidad: Severidad;
  confirmaciones: number;
  duplicadoDeId: string | null;
  contienePersonas: boolean;
  contienePatente: boolean;
  creadoEn: string;
}

export interface DenunciaAdmin extends Denuncia {
  zona: Zona;
}

async function leerJson(response: Response): Promise<any> {
  return response.json().catch(() => ({}));
}

export async function fetchDenuncias(filtros?: {
  categoria?: Categoria;
  estado?: Estado;
  orden?: "recientes" | "confirmaciones";
  limit?: number;
}): Promise<Denuncia[]> {
  const params = new URLSearchParams();
  if (filtros?.categoria) params.set("categoria", filtros.categoria);
  if (filtros?.estado) params.set("estado", filtros.estado);
  if (filtros?.orden) params.set("orden", filtros.orden);
  if (filtros?.limit) params.set("limit", String(filtros.limit));

  const query = params.toString();
  const res = await fetch(`/api/denuncias${query ? `?${query}` : ""}`);
  const data = await leerJson(res);
  if (!res.ok) {
    throw new Error(data.error ?? "No se pudieron cargar las denuncias");
  }
  return data.denuncias as Denuncia[];
}

export async function fetchDenuncia(id: string): Promise<Denuncia | null> {
  const res = await fetch(`/api/denuncias/${id}`);
  if (res.status === 404) return null;
  const data = await leerJson(res);
  if (!res.ok) {
    throw new Error(data.error ?? "No se pudo cargar la denuncia");
  }
  return data.denuncia as Denuncia;
}

const DEVICE_ID_KEY = "tesa_device_id";

export function getOrCreateDeviceId(): string {
  if (typeof window === "undefined") return "";
  let id = window.localStorage.getItem(DEVICE_ID_KEY);
  if (!id) {
    id = crypto.randomUUID();
    window.localStorage.setItem(DEVICE_ID_KEY, id);
  }
  return id;
}

export interface VotoResultado {
  ok: boolean;
  yaVotada?: boolean;
  denuncia?: Denuncia;
  error?: string;
}

export async function votarDenuncia(id: string): Promise<VotoResultado> {
  const res = await fetch(`/api/denuncias/${id}/voto`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ device_id: getOrCreateDeviceId() }),
  });
  const data = await leerJson(res);
  if (res.status === 409) {
    return { ok: false, yaVotada: true, error: data.error };
  }
  if (!res.ok) {
    return {
      ok: false,
      error: data.error ?? "No se pudo confirmar el reporte",
    };
  }
  return { ok: true, denuncia: data.denuncia as Denuncia };
}

export type CrearDenunciaResultado =
  | { status: "creada"; denuncia: Denuncia }
  | { status: "duplicada"; denuncia: Denuncia; error: string }
  | {
      status: "rechazada";
      error: string;
      contienePersonas?: boolean;
      contienePatente?: boolean;
    }
  | { status: "error"; error: string };

export async function crearDenuncia(params: {
  imagen: File;
  lat: number;
  lng: number;
}): Promise<CrearDenunciaResultado> {
  const formData = new FormData();
  formData.append("imagen", params.imagen);
  formData.append("lat", String(params.lat));
  formData.append("lng", String(params.lng));

  let res: Response;
  try {
    res = await fetch("/api/denuncias", { method: "POST", body: formData });
  } catch {
    return { status: "error", error: "No se pudo conectar con el servidor" };
  }
  const data = await leerJson(res);

  if (res.status === 201) {
    return { status: "creada", denuncia: data.denuncia as Denuncia };
  }
  if (res.status === 409) {
    return {
      status: "duplicada",
      denuncia: data.denuncia as Denuncia,
      error: data.error,
    };
  }
  if (res.status === 422) {
    return {
      status: "rechazada",
      error: data.error,
      contienePersonas: data.contiene_personas,
      contienePatente: data.contiene_patente,
    };
  }
  return {
    status: "error",
    error: data.error ?? "Error inesperado al crear la denuncia",
  };
}

const ADMIN_TOKEN_KEY = "tesa_admin_token";

// El token viaja en la URL (/admin?token=xxx) y se persiste en localStorage
// para no tener que repetirlo en cada navegacion. Ver seccion 8.2 de la spec.
export function getAdminToken(): string | null {
  if (typeof window === "undefined") return null;
  const desdeUrl = new URLSearchParams(window.location.search).get("token");
  if (desdeUrl) {
    window.localStorage.setItem(ADMIN_TOKEN_KEY, desdeUrl);
    return desdeUrl;
  }
  return window.localStorage.getItem(ADMIN_TOKEN_KEY);
}

export async function fetchAdminDenuncias(
  token: string,
): Promise<DenunciaAdmin[]> {
  const res = await fetch("/api/admin/denuncias", {
    headers: { "X-Admin-Token": token },
  });
  if (res.status === 401) throw new Error("UNAUTHORIZED");
  const data = await leerJson(res);
  if (!res.ok) {
    throw new Error(
      data.error ?? "No se pudo cargar el panel de administracion",
    );
  }
  return data.denuncias as DenunciaAdmin[];
}

export async function actualizarEstadoDenuncia(
  id: string,
  estado: Estado,
  token: string,
): Promise<Denuncia> {
  const res = await fetch(`/api/admin/denuncias/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json", "X-Admin-Token": token },
    body: JSON.stringify({ estado }),
  });
  const data = await leerJson(res);
  if (!res.ok) {
    throw new Error(data.error ?? "No se pudo actualizar el estado");
  }
  return data.denuncia as Denuncia;
}
