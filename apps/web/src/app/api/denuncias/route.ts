import { db, Categoria, EstadoDenuncia } from "@tesa/db";
import {
  esMimeValido,
  procesarImagenDenuncia,
  TAMANO_MAXIMO_BYTES,
} from "@/lib/image";
import {
  analizarImagen,
  compararConCandidatos,
  CandidatoDeduplicacion,
} from "@/lib/ai";
import { subirImagenDenuncia } from "@/lib/storage";
import { bboxAlrededorDe, haversineMetros } from "@/lib/geo";
import { obtenerDireccion } from "@/lib/geocode";

export const dynamic = "force-dynamic";

const RADIO_DUPLICADOS_M = 75;
const VENTANA_DUPLICADOS_DIAS = 30;
const MAX_CANDIDATOS = 5;
const UMBRAL_DUPLICADO = 0.75;

function jsonError(
  status: number,
  error: string,
  extra?: Record<string, unknown>,
) {
  return Response.json({ error, ...extra }, { status });
}

export async function POST(request: Request) {
  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return jsonError(400, "El cuerpo debe ser multipart/form-data");
  }

  const imagen = formData.get("imagen");
  const latRaw = formData.get("lat");
  const lngRaw = formData.get("lng");

  if (!(imagen instanceof File)) {
    return jsonError(400, 'Falta el archivo "imagen"');
  }
  const lat = Number(latRaw);
  const lng = Number(lngRaw);
  if (
    !Number.isFinite(lat) ||
    !Number.isFinite(lng) ||
    Math.abs(lat) > 90 ||
    Math.abs(lng) > 180
  ) {
    return jsonError(400, 'Coordenadas "lat"/"lng" invalidas');
  }
  if (!esMimeValido(imagen.type)) {
    return jsonError(400, `Tipo de imagen no soportado: ${imagen.type}`);
  }
  if (imagen.size > TAMANO_MAXIMO_BYTES) {
    return jsonError(400, "La imagen supera el tamano maximo permitido");
  }

  const bufferOriginal = Buffer.from(await imagen.arrayBuffer());
  const { buffer: bufferProcesado, contentType } =
    await procesarImagenDenuncia(bufferOriginal);

  let moderacion;
  try {
    moderacion = await analizarImagen(bufferProcesado, contentType);
  } catch (err) {
    return jsonError(502, `Fallo el servicio de IA: ${(err as Error).message}`);
  }

  if (!moderacion.apta) {
    await db.moderacionLog.create({
      data: {
        denunciaId: null,
        payloadIa: JSON.stringify(moderacion),
        resultado: "rechazada",
      },
    });
    return jsonError(422, moderacion.motivo_rechazo ?? "Imagen no apta", {
      contiene_personas: moderacion.contiene_personas,
      contiene_patente: moderacion.contiene_patente,
    });
  }

  const bbox = bboxAlrededorDe(lat, lng, RADIO_DUPLICADOS_M);
  const desde = new Date(
    Date.now() - VENTANA_DUPLICADOS_DIAS * 24 * 60 * 60 * 1000,
  );
  const candidatos = await db.denuncia.findMany({
    where: {
      categoria: moderacion.categoria as Categoria,
      estado: { not: "resuelta" as EstadoDenuncia },
      creadoEn: { gte: desde },
      lat: { gte: bbox.minLat, lte: bbox.maxLat },
      lng: { gte: bbox.minLng, lte: bbox.maxLng },
    },
    take: MAX_CANDIDATOS * 3,
  });

  const candidatosCercanos = candidatos
    .map((c) => ({
      candidato: c,
      distancia: haversineMetros(lat, lng, c.lat, c.lng),
    }))
    .filter((c) => c.distancia <= RADIO_DUPLICADOS_M)
    .sort((a, b) => a.distancia - b.distancia)
    .slice(0, MAX_CANDIDATOS);

  // Descargamos las imágenes de los candidatos cercanos en paralelo
  const candidatosConBuffer = (
    await Promise.all(
      candidatosCercanos.map(async ({ candidato, distancia }) => {
        try {
          const respuestaImagen = await fetch(candidato.imagenUrl);
          if (!respuestaImagen.ok) return null;
          const buffer = Buffer.from(await respuestaImagen.arrayBuffer());
          return {
            id: candidato.id,
            buffer,
            distanciaMetros: distancia,
          };
        } catch {
          return null;
        }
      }),
    )
  ).filter((c) => c !== null) as CandidatoDeduplicacion[];

  if (candidatosConBuffer.length > 0) {
    try {
      const comparacion = await compararConCandidatos(
        bufferProcesado,
        candidatosConBuffer,
        contentType,
      );

      if (
        comparacion.mismo_hecho &&
        comparacion.candidato_id &&
        comparacion.confianza >= UMBRAL_DUPLICADO
      ) {
        const actualizada = await db.denuncia.update({
          where: { id: comparacion.candidato_id },
          data: { confirmaciones: { increment: 1 } },
        });
        await db.moderacionLog.create({
          data: {
            denunciaId: comparacion.candidato_id,
            payloadIa: JSON.stringify(comparacion),
            resultado: "duplicada",
          },
        });
        return jsonError(409, "Ya existe una denuncia de este hecho", {
          denuncia: actualizada,
        });
      }
    } catch (err) {
      console.error("Error durante la comparación de duplicados con IA:", err);
      // Si la comparación de la IA falla de manera general, continuamos para no bloquear la creación
    }
  }

  const imagenUrl = await subirImagenDenuncia(bufferProcesado, contentType);
  const { direccion, barrio } = await obtenerDireccion(lat, lng);

  const denuncia = await db.denuncia.create({
    data: {
      categoria: moderacion.categoria as Categoria,
      descripcionIa: moderacion.descripcion,
      imagenUrl,
      lat,
      lng,
      direccion,
      barrio,
      severidad: moderacion.severidad,
      contienePersonas: moderacion.contiene_personas,
      contienePatente: moderacion.contiene_patente,
    },
  });

  await db.moderacionLog.create({
    data: {
      denunciaId: denuncia.id,
      payloadIa: JSON.stringify(moderacion),
      resultado: "aprobada",
    },
  });

  return Response.json({ denuncia }, { status: 201 });
}

const CATEGORIAS_VALIDAS = [
  "bache",
  "arbol_caido",
  "auto_abandonado",
  "alumbrado",
  "residuos",
  "otro",
];
const ESTADOS_VALIDOS = ["nueva", "derivada", "en_curso", "resuelta"];

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;

  const categoria = params.get("categoria");
  const estado = params.get("estado");
  const orden =
    params.get("orden") === "recientes" ? "recientes" : "confirmaciones";
  const limit = Math.min(Number(params.get("limit")) || 100, 200);

  if (categoria && !CATEGORIAS_VALIDAS.includes(categoria)) {
    return jsonError(400, `Categoria invalida: ${categoria}`);
  }
  if (estado && !ESTADOS_VALIDOS.includes(estado)) {
    return jsonError(400, `Estado invalido: ${estado}`);
  }

  const minLat = params.get("minLat");
  const maxLat = params.get("maxLat");
  const minLng = params.get("minLng");
  const maxLng = params.get("maxLng");
  const bboxCompleto = [minLat, maxLat, minLng, maxLng].every(
    (v) => v !== null && Number.isFinite(Number(v)),
  );

  const denuncias = await db.denuncia.findMany({
    where: {
      ...(categoria ? { categoria: categoria as Categoria } : {}),
      ...(estado ? { estado: estado as EstadoDenuncia } : {}),
      ...(bboxCompleto
        ? {
            lat: { gte: Number(minLat), lte: Number(maxLat) },
            lng: { gte: Number(minLng), lte: Number(maxLng) },
          }
        : {}),
    },
    orderBy:
      orden === "recientes" ? { creadoEn: "desc" } : { confirmaciones: "desc" },
    take: limit,
  });

  return Response.json({ denuncias });
}
