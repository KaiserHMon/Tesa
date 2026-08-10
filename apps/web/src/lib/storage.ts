import { randomUUID } from "crypto";
import { createClient } from "@supabase/supabase-js";

// Se obtiene desde las variables de entorno.
const SUPABASE_URL = process.env.SUPABASE_URL || "";
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
const SUPABASE_STORAGE_BUCKET =
  process.env.SUPABASE_STORAGE_BUCKET || "tesaimagenes";

function getClient() {
  return createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
}

const EXTENSION_POR_MIME: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export async function subirImagenDenuncia(
  buffer: Buffer,
  contentType: string,
): Promise<string> {
  if (process.env.USE_MOCK_AI === "true") {
    return "https://images.unsplash.com/photo-1597481499750-3e6b22637e12?auto=format&fit=crop&w=600&q=80";
  }

  const supabase = getClient();
  const extension = EXTENSION_POR_MIME[contentType] ?? "jpg";
  const path = `denuncias/${randomUUID()}.${extension}`;

  const { error } = await supabase.storage
    .from(SUPABASE_STORAGE_BUCKET)
    .upload(path, buffer, {
      contentType,
      upsert: false,
    });

  if (error) {
    throw new Error(
      `No se pudo subir la imagen a Supabase Storage: ${error.message}`,
    );
  }

  const { data } = supabase.storage
    .from(SUPABASE_STORAGE_BUCKET)
    .getPublicUrl(path);
  return data.publicUrl;
}
