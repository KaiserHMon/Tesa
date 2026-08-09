import sharp from "sharp";

export const MIME_PERMITIDOS = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;
export const TAMANO_MAXIMO_BYTES = 10 * 1024 * 1024; // 10MB antes de comprimir
const LADO_MAYOR_MAXIMO = 1600;

// Reencodea a JPEG, redimensiona al lado mayor y descarta EXIF/metadata
// (sharp no preserva metadata salvo que se llame a .withMetadata()).
export async function procesarImagenDenuncia(
  buffer: Buffer,
): Promise<{ buffer: Buffer; contentType: "image/jpeg" }> {
  const procesada = await sharp(buffer)
    .rotate() // aplica la orientacion EXIF antes de descartarla
    .resize({
      width: LADO_MAYOR_MAXIMO,
      height: LADO_MAYOR_MAXIMO,
      fit: "inside",
      withoutEnlargement: true,
    })
    .jpeg({ quality: 82 })
    .toBuffer();

  return { buffer: procesada, contentType: "image/jpeg" };
}

export function esMimeValido(
  mime: string,
): mime is (typeof MIME_PERMITIDOS)[number] {
  return (MIME_PERMITIDOS as readonly string[]).includes(mime);
}
