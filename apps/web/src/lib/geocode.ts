interface DireccionNominatim {
  direccion: string | null;
  barrio: string | null;
}

// Geocodificacion inversa best-effort. Si Nominatim falla o se agota la cuota,
// la denuncia igual se persiste sin direccion/barrio (las coordenadas son la fuente de verdad).
// El barrio se usa luego para clasificar microcentro/periferia (ver lib/zona.ts); Nominatim no
// siempre lo devuelve, y cuando lo hace puede venir bajo distintas claves segun la zona.
export async function obtenerDireccion(
  lat: number,
  lng: number,
): Promise<DireccionNominatim> {
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&addressdetails=1`;
    const respuesta = await fetch(url, {
      headers: { "User-Agent": "tesa-denuncias-mvp/1.0" },
      signal: AbortSignal.timeout(3000),
    });
    if (!respuesta.ok) return { direccion: null, barrio: null };

    const data = (await respuesta.json()) as {
      display_name?: string;
      address?: Record<string, string>;
    };
    const address = data.address ?? {};
    const barrio =
      address.suburb ??
      address.neighbourhood ??
      address.quarter ??
      address.city_district ??
      null;

    return { direccion: data.display_name ?? null, barrio };
  } catch {
    return { direccion: null, barrio: null };
  }
}
