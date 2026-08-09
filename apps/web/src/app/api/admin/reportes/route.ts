import { db } from "@tesa/db";
import { tieneTokenAdminValido } from "@/lib/admin-auth";
import { clasificarZona, type Zona } from "@/lib/zona";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  if (!tieneTokenAdminValido(request)) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }

  const barrios = await db.denuncia.findMany({ select: { barrio: true } });

  const porZona: Record<Zona, number> = {
    microcentro: 0,
    periferia: 0,
    sin_barrio: 0,
  };
  for (const { barrio } of barrios) {
    porZona[clasificarZona(barrio)] += 1;
  }

  return Response.json({
    total: barrios.length,
    porZona,
  });
}
