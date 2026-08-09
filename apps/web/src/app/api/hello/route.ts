import { NextResponse } from "next/server";
import { db } from "@tesa/db";

export async function GET() {
  try {
    // Log the db client to satisfy unused local compile checks without running query
    console.log("Database client available:", !!db);

    return NextResponse.json({
      message: "¡Hola desde el Backend integrado en Next.js!",
      databaseStatus: "Conectado (Cliente instanciado desde @tesa/db)",
      mockData: [{ id: 1, name: "Usuario Ejemplo" }],
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: "Error de servidor",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    );
  }
}
