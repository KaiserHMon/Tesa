import { GoogleGenerativeAI } from "@google/generative-ai";

// Definición de tipos de respuesta de la IA
export interface ResultadoModeracion {
  apta: boolean;
  motivo_rechazo: string | null;
  categoria:
    | "bache"
    | "arbol_caido"
    | "auto_abandonado"
    | "semaforo roto"
    | "graffiti"
    | "caño de agua roto";
  descripcion: string;
  severidad: "baja" | "media" | "alta";
  contiene_personas: boolean;
  contiene_patente: boolean;
}

export interface ResultadoDeduplicacion {
  mismo_hecho: boolean;
  confianza: number;
  justificacion: string;
}

// Se obtiene desde las variables de entorno.
const apiKey = process.env.GEMINI_API_KEY;
const useMock = process.env.USE_MOCK_AI === "true";

const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;

/**
 * Convierte un Buffer a un objeto compatible con la API de Gemini (InlineData)
 */
function bufferToGenerativePart(buffer: Buffer, mimeType: string) {
  return {
    inlineData: {
      data: buffer.toString("base64"),
      mimeType,
    },
  };
}

/**
 * LLAMADA #1: Modera la imagen del siniestro y la clasifica si es apta.
 * Criterios de rechazo: selfies, capturas de pantalla, fotos obscenas, violentas o sin relación con siniestros urbanos.
 */
export async function analizarImagen(
  imageBuffer: Buffer,
  mimeType: string = "image/jpeg",
): Promise<ResultadoModeracion> {
  if (useMock || !genAI) {
    console.warn(
      "⚠️ AI Service: Usando respuesta simulada (Mock) para analizarImagen",
    );
    await new Promise((resolve) => setTimeout(resolve, 1500));
    return {
      apta: true,
      motivo_rechazo: null,
      categoria: "bache",
      descripcion:
        "Bache profundo de aproximadamente 1 metro sobre calzada de asfalto.",
      severidad: "media",
      contiene_personas: false,
      contiene_patente: false,
    };
  }

  try {
    const model = genAI.getGenerativeModel({
      model: "gemini-flash-latest",
    });

    const prompt = `Analizá la siguiente imagen de un reporte de siniestro urbano y determiná si es apta para su publicación, su categoría, severidad y descripción.
Solo se permiten imágenes que muestren problemas reales del espacio público (baches, árboles caídos, semáforos rotos, etc.).
Rechazá imágenes indebidas, capturas de pantalla, selfies, memes, fotos sin relación con la vía pública, o imágenes violentas/sexuales.
Además, detectá si en la imagen se visualizan rostros de personas o patentes de vehículos de forma legible.`;

    // Usamos definición de esquema nativa con strings para evitar importar "Type" no exportado por el SDK
    const responseSchema = {
      type: "object" as const,
      properties: {
        apta: {
          type: "boolean" as const,
          description:
            "True si la foto muestra un siniestro urbano real en la vía pública y es apta para publicar.",
        },
        motivo_rechazo: {
          type: "string" as const,
          nullable: true,
          description:
            "Motivo del rechazo en español si apta es false (ej: 'La foto es una selfie', 'No se identifica un siniestro').",
        },
        categoria: {
          type: "string" as const,
          enum: [
            "bache",
            "arbol_caido",
            "auto_abandonado",
            "alumbrado",
            "residuos",
            "otro",
          ],
          description: "La categoría del siniestro detectado.",
        },
        descripcion: {
          type: "string" as const,
          description:
            "Breve descripción en español del siniestro visible en la imagen.",
        },
        severidad: {
          type: "string" as const,
          enum: ["baja", "media", "alta"],
          description: "Nivel de severidad o urgencia visual del reporte.",
        },
        contiene_personas: {
          type: "boolean" as const,
          description:
            "True si se observan rostros de personas legibles o identificables.",
        },
        contiene_patente: {
          type: "boolean" as const,
          description:
            "True si se observa la patente o dominio de un vehículo de forma legible.",
        },
      },
      required: [
        "apta",
        "motivo_rechazo",
        "categoria",
        "descripcion",
        "severidad",
        "contiene_personas",
        "contiene_patente",
      ],
    };

    const imagePart = bufferToGenerativePart(imageBuffer, mimeType);

    const result = await model.generateContent({
      contents: [
        {
          role: "user",
          parts: [{ text: prompt }, imagePart],
        },
      ],
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema: responseSchema as any,
        temperature: 0.1,
      },
    });

    const text = result.response.text();
    return JSON.parse(text) as ResultadoModeracion;
  } catch (error) {
    console.error("Error en analizarImagen con Gemini:", error);
    throw new Error("Error en la moderación y clasificación por IA.");
  }
}

/**
 * LLAMADA #2: Compara dos imágenes y determina si corresponden al mismo hecho físico.
 * Recibe la distancia en metros como contexto para mejorar la exactitud.
 */
export async function compararImagenes(
  imgBufferA: Buffer,
  imgBufferB: Buffer,
  distanciaMetros: number,
  mimeType: string = "image/jpeg",
): Promise<ResultadoDeduplicacion> {
  if (useMock || !genAI) {
    console.warn(
      "⚠️ AI Service: Usando respuesta simulada (Mock) para compararImagenes",
    );
    await new Promise((resolve) => setTimeout(resolve, 2000));
    const esDuplicado = distanciaMetros < 100;
    return {
      mismo_hecho: esDuplicado,
      confianza: esDuplicado ? 0.91 : 0.08,
      justificacion: esDuplicado
        ? "Ambas imágenes muestran la misma obstrucción vial/bache desde perspectivas similares, coincidiendo el entorno físico."
        : "Las fotos corresponden a elementos completamente distintos o no guardan relación.",
    };
  }

  try {
    const model = genAI.getGenerativeModel({
      model: "gemini-flash-latest",
    });

    const prompt = `Estás auditando reportes ciudadanos de siniestros urbanos.
Compará la 'Imagen A' (el reporte existente) con la 'Imagen B' (la nueva carga).
Sabemos que la distancia física estimada entre los dos reportes es de aproximadamente ${distanciaMetros.toFixed(1)} metros.
Determiná si ambas imágenes corresponden EXACTAMENTE al mismo hecho o siniestro físico (por ejemplo, el mismo árbol caído, el mismo bache en la calle, el mismo auto abandonado).
Considerá marcas viales, edificios de fondo, vegetación y la forma/detalle del siniestro.`;

    const responseSchema = {
      type: "object" as const,
      properties: {
        mismo_hecho: {
          type: "boolean" as const,
          description:
            "True si y solo si ambas fotos muestran el mismo evento físico/siniestro en la vía pública.",
        },
        confianza: {
          type: "number" as const,
          description:
            "Nivel de confianza de que es el mismo hecho físico, valor flotante entre 0.0 y 1.0.",
        },
        justificacion: {
          type: "string" as const,
          description:
            "Justificación breve en español sobre la decisión visual.",
        },
      },
      required: ["mismo_hecho", "confianza", "justificacion"],
    };

    const partA = bufferToGenerativePart(imgBufferA, mimeType);
    const partB = bufferToGenerativePart(imgBufferB, mimeType);

    const result = await model.generateContent({
      contents: [
        {
          role: "user",
          parts: [
            { text: prompt },
            { text: "Imagen A (Existente):" },
            partA,
            { text: "Imagen B (Nueva):" },
            partB,
          ],
        },
      ],
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema: responseSchema as any,
        temperature: 0.1,
      },
    });

    const text = result.response.text();
    return JSON.parse(text) as ResultadoDeduplicacion;
  } catch (error) {
    console.error("Error en compararImagenes con Gemini:", error);
    throw new Error("Error en la deduplicación por IA.");
  }
}

export interface CandidatoDeduplicacion {
  id: string;
  buffer: Buffer;
  distanciaMetros: number;
}

export interface ResultadoDeduplicacionMultiple {
  mismo_hecho: boolean;
  candidato_id: string | null;
  confianza: number;
  justificacion: string;
}

/**
 * LLAMADA #2 (Optimizada): Compara una nueva imagen con múltiples candidatos en una sola llamada de IA.
 */
export async function compararConCandidatos(
  imagenNueva: Buffer,
  candidatos: CandidatoDeduplicacion[],
  mimeType: string = "image/jpeg",
): Promise<ResultadoDeduplicacionMultiple> {
  if (candidatos.length === 0) {
    return {
      mismo_hecho: false,
      candidato_id: null,
      confianza: 0,
      justificacion: "No se proporcionaron candidatos para comparar.",
    };
  }

  if (useMock || !genAI) {
    console.warn(
      "⚠️ AI Service: Usando respuesta simulada (Mock) para compararConCandidatos",
    );
    await new Promise((resolve) => setTimeout(resolve, 2000));
    // Simulamos que coincide con el primer candidato si la distancia es menor a 100m
    const primerC = candidatos[0];
    const esDuplicado = primerC.distanciaMetros < 100;
    return {
      mismo_hecho: esDuplicado,
      candidato_id: esDuplicado ? primerC.id : null,
      confianza: esDuplicado ? 0.91 : 0.08,
      justificacion: esDuplicado
        ? `Ambas imágenes muestran el mismo siniestro en la vía pública (Candidato ${primerC.id}), coincidiendo el entorno físico.`
        : "No se identificaron coincidencias visuales claras con los candidatos provistos.",
    };
  }

  try {
    const model = genAI.getGenerativeModel({
      model: "gemini-flash-latest",
    });

    const prompt = `Estás auditando reportes ciudadanos de siniestros urbanos.
Analizá la 'Imagen Nueva' (reporte entrante) y comparala con la lista de imágenes de reportes existentes ('Candidatos').
Cada candidato tiene un 'ID' y una 'distanciaMetros' estimada con respecto al nuevo reporte.
Determiná si la 'Imagen Nueva' corresponde EXACTAMENTE al mismo siniestro físico en el espacio público que ALGUNAS de las candidatas (ej. el mismo bache, el mismo árbol caído, etc.).
Considerá elementos fijos de fondo (fachadas de casas, postes, cables, veredas) y detalles singulares del siniestro.
Si coincide con alguno, indicá 'mismo_hecho: true' y el 'candidato_id' correspondiente. Si no coincide con ninguno, indicá 'mismo_hecho: false' y 'candidato_id: null'.`;

    const responseSchema = {
      type: "object" as const,
      properties: {
        mismo_hecho: {
          type: "boolean" as const,
          description:
            "True si y solo si la Imagen Nueva muestra exactamente el mismo evento físico que alguna de las imágenes candidatas.",
        },
        candidato_id: {
          type: "string" as const,
          nullable: true,
          description:
            "El ID del candidato correspondiente al siniestro duplicado. Debe ser null si mismo_hecho es false.",
        },
        confianza: {
          type: "number" as const,
          description:
            "Nivel de confianza de que es el mismo hecho físico, valor flotante entre 0.0 y 1.0.",
        },
        justificacion: {
          type: "string" as const,
          description:
            "Justificación detallada de la decisión visual en español.",
        },
      },
      required: ["mismo_hecho", "candidato_id", "confianza", "justificacion"],
    };

    const parts: any[] = [
      { text: prompt },
      { text: "Imagen Nueva (Reporte Entrante):" },
      bufferToGenerativePart(imagenNueva, mimeType),
    ];

    candidatos.forEach((c, idx) => {
      parts.push({
        text: `\nCandidato #${idx + 1} - ID: ${c.id} - Distancia estimada: ${c.distanciaMetros.toFixed(1)} metros:`,
      });
      parts.push(bufferToGenerativePart(c.buffer, mimeType));
    });

    const result = await model.generateContent({
      contents: [
        {
          role: "user",
          parts: parts,
        },
      ],
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema: responseSchema as any,
        temperature: 0.1,
      },
    });

    const text = result.response.text();
    return JSON.parse(text) as ResultadoDeduplicacionMultiple;
  } catch (error) {
    console.error("Error en compararConCandidatos con Gemini:", error);
    throw new Error("Error en la deduplicación por IA.");
  }
}
