import { db } from "@tesa/db";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: { id: string } },
) {
  const denuncia = await db.denuncia.findUnique({ where: { id: params.id } });
  if (!denuncia) {
    return Response.json({ error: "Denuncia no encontrada" }, { status: 404 });
  }
  return Response.json({ denuncia });
}
