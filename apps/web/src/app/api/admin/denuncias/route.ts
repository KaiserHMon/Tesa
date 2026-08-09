import { db } from "@tesa/db";
import { tieneTokenAdminValido } from "@/lib/admin-auth";
import { clasificarZona } from "@/lib/zona";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!tieneTokenAdminValido(request)) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }

  const params = new URL(request.url).searchParams;
  const desdeRaw = params.get("desde");
  const hastaRaw = params.get("hasta");

  const desde = desdeRaw ? new Date(desdeRaw) : null;
  const hasta = hastaRaw ? new Date(hastaRaw) : null;
  if (desdeRaw && Number.isNaN(desde?.getTime())) {
    return Response.json(
      { error: `Fecha "desde" invalida: ${desdeRaw}` },
      { status: 400 },
    );
  }
  if (hastaRaw && Number.isNaN(hasta?.getTime())) {
    return Response.json(
      { error: `Fecha "hasta" invalida: ${hastaRaw}` },
      { status: 400 },
    );
  }

  const denuncias = await db.denuncia.findMany({
    where: {
      ...(desde || hasta
        ? {
            creadoEn: {
              ...(desde ? { gte: desde } : {}),
              ...(hasta ? { lte: hasta } : {}),
            },
          }
        : {}),
    },
    orderBy: { creadoEn: "desc" },
  });

  return Response.json({
    denuncias: denuncias.map((d) => ({ ...d, zona: clasificarZona(d.barrio) })),
  });
}
