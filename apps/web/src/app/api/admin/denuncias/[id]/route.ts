import { db, EstadoDenuncia, Prisma } from "@tesa/db";
import { tieneTokenAdminValido } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

const ESTADOS_VALIDOS = ["nueva", "derivada", "en_curso", "resuelta"];

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } },
) {
  if (!tieneTokenAdminValido(request)) {
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }

  let body: { estado?: string } = {};
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Body invalido" }, { status: 400 });
  }

  if (!body.estado || !ESTADOS_VALIDOS.includes(body.estado)) {
    return Response.json(
      {
        error: `Estado invalido. Valores permitidos: ${ESTADOS_VALIDOS.join(", ")}`,
      },
      { status: 400 },
    );
  }

  try {
    const denuncia = await db.denuncia.update({
      where: { id: params.id },
      data: { estado: body.estado as EstadoDenuncia },
    });
    return Response.json({ denuncia });
  } catch (err) {
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === "P2025"
    ) {
      return Response.json(
        { error: "Denuncia no encontrada" },
        { status: 404 },
      );
    }
    throw err;
  }
}
