import { vi, describe, it, expect, beforeEach, afterEach } from "vitest";

const mockGenerateContent = vi.fn();
const mockGetGenerativeModel = vi.fn(() => ({
  generateContent: mockGenerateContent,
}));

// Mock del SDK de Google Generative AI usando una clase constructible
vi.mock("@google/generative-ai", () => {
  return {
    GoogleGenerativeAI: class {
      getGenerativeModel = mockGetGenerativeModel;
    },
  };
});

describe("AI Moderation and Deduplication Service", () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    vi.resetModules();
    vi.clearAllMocks();
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  describe("Modo Simulación (Mock Mode)", () => {
    it("debe retornar la respuesta simulada para analizarImagen cuando USE_MOCK_AI es true", async () => {
      process.env.USE_MOCK_AI = "true";
      process.env.GEMINI_API_KEY = ""; // Sin API Key para forzar mock

      const { analizarImagen } = await import("../ai");
      const dummyBuffer = Buffer.from("dummy-image-data");

      const res = await analizarImagen(dummyBuffer);
      expect(res).toEqual({
        apta: true,
        motivo_rechazo: null,
        categoria: "bache",
        descripcion: expect.any(String),
        severidad: "media",
        contiene_personas: false,
        contiene_patente: false,
      });
    });

    it("debe retornar la respuesta simulada para compararImagenes basada en la distancia", async () => {
      process.env.USE_MOCK_AI = "true";
      process.env.GEMINI_API_KEY = "";

      const { compararImagenes } = await import("../ai");
      const dummyBuffer = Buffer.from("dummy");

      // Menor a 100m -> Duplicado
      const resCercano = await compararImagenes(dummyBuffer, dummyBuffer, 50);
      expect(resCercano.mismo_hecho).toBe(true);
      expect(resCercano.confianza).toBeGreaterThan(0.75);

      // Mayor a 100m -> No duplicado
      const resLejano = await compararImagenes(dummyBuffer, dummyBuffer, 150);
      expect(resLejano.mismo_hecho).toBe(false);
      expect(resLejano.confianza).toBeLessThan(0.5);
    });

    it("debe retornar la respuesta simulada para compararConCandidatos basada en el primer candidato", async () => {
      process.env.USE_MOCK_AI = "true";
      process.env.GEMINI_API_KEY = "";

      const { compararConCandidatos } = await import("../ai");
      const dummyNew = Buffer.from("new-image");
      const candidatos = [
        {
          id: "cand-123",
          buffer: Buffer.from("cand-image"),
          distanciaMetros: 45,
        },
      ];

      const res = await compararConCandidatos(dummyNew, candidatos);
      expect(res.mismo_hecho).toBe(true);
      expect(res.candidato_id).toBe("cand-123");
      expect(res.confianza).toBeGreaterThan(0.75);
    });
  });

  describe("Modo Integración Gemini API (Mockeado)", () => {
    it("debe llamar a Gemini para analizarImagen con la estructura y prompt correctos", async () => {
      process.env.USE_MOCK_AI = "false";
      process.env.GEMINI_API_KEY = "test-api-key";

      const mockResponseText = JSON.stringify({
        apta: false,
        motivo_rechazo: "La foto contiene una patente de vehiculo legible",
        categoria: "auto_abandonado",
        descripcion: "Auto abandonado en la calle",
        severidad: "alta",
        contiene_personas: false,
        contiene_patente: true,
      });

      mockGenerateContent.mockResolvedValue({
        response: {
          text: () => mockResponseText,
        },
      });

      const { analizarImagen } = await import("../ai");
      const dummyBuffer = Buffer.from("dummy-image");

      const res = await analizarImagen(dummyBuffer, "image/png");

      expect(mockGetGenerativeModel).toHaveBeenCalledWith({
        model: "gemini-flash-latest",
      });
      expect(mockGenerateContent).toHaveBeenCalled();
      expect(res).toEqual({
        apta: false,
        motivo_rechazo: "La foto contiene una patente de vehiculo legible",
        categoria: "auto_abandonado",
        descripcion: "Auto abandonado en la calle",
        severidad: "alta",
        contiene_personas: false,
        contiene_patente: true,
      });
    });

    it("debe llamar a Gemini para compararConCandidatos y procesar multiples candidatos", async () => {
      process.env.USE_MOCK_AI = "false";
      process.env.GEMINI_API_KEY = "test-api-key";

      const mockResponseText = JSON.stringify({
        mismo_hecho: true,
        candidato_id: "candidato-2",
        confianza: 0.95,
        justificacion:
          "Ambas fotos muestran el mismo pozo de agua y el mismo cartel comercial al fondo.",
      });

      mockGenerateContent.mockResolvedValue({
        response: {
          text: () => mockResponseText,
        },
      });

      const { compararConCandidatos } = await import("../ai");
      const dummyNew = Buffer.from("new-image");
      const candidatos = [
        {
          id: "candidato-1",
          buffer: Buffer.from("cand-1"),
          distanciaMetros: 15,
        },
        {
          id: "candidato-2",
          buffer: Buffer.from("cand-2"),
          distanciaMetros: 8,
        },
      ];

      const res = await compararConCandidatos(
        dummyNew,
        candidatos,
        "image/jpeg",
      );

      expect(mockGenerateContent).toHaveBeenCalled();
      expect(res).toEqual({
        mismo_hecho: true,
        candidato_id: "candidato-2",
        confianza: 0.95,
        justificacion:
          "Ambas fotos muestran el mismo pozo de agua y el mismo cartel comercial al fondo.",
      });
    });
  });
});
