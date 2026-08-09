import { db, Prisma } from "@tesa/db";
import { calcularVoterHash, obtenerIpCliente } from "@/lib/voter-hash";

export const dynamic = "force-dynamic";

export async function POST(
  request: Request,
  { params }: { params: { id: string } },
) {
  const denuncia = await db.denuncia.findUnique({ where: { id: params.id } });
  if (!denuncia) {
    return Response.json({ error: "Denuncia no encontrada" }, { status: 404 });
  }

  let body: { device_id?: string } = {};
  try {
    body = await request.json();
  } catch {
    // sin body -> device_id undefined, se rechaza abajo
  }
  if (!body.device_id || typeof body.device_id !== "string") {
    return Response.json({ error: 'Falta "device_id"' }, { status: 400 });
  }

  const voterHash = calcularVoterHash(
    body.device_id,
    obtenerIpCliente(request),
  );

  try {
    await db.voto.create({
      data: { denunciaId: denuncia.id, voterHash },
    });
  } catch (err) {
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === "P2002"
    ) {
      return Response.json(
        { error: "Ya votaste esta denuncia" },
        { status: 409 },
      );
    }
    throw err;
  }

  const actualizada = await db.denuncia.update({
    where: { id: denuncia.id },
    data: { confirmaciones: { increment: 1 } },
  });

  return Response.json({ denuncia: actualizada }, { status: 201 });
}
