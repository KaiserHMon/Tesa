import { describe, it, expect } from "vitest";
import { calcularPrioridad, obtenerCategoriaPrioridad } from "../prioridad";

describe("Cálculo de Prioridad de Denuncias", () => {
  it("debe calcular correctamente la severidad visual inicial", () => {
    const ahora = new Date();

    const denunciaBaja = {
      severidad: "baja",
      confirmaciones: 0,
      creadoEn: ahora,
    };
    const denunciaMedia = {
      severidad: "media",
      confirmaciones: 0,
      creadoEn: ahora,
    };
    const denunciaAlta = {
      severidad: "alta",
      confirmaciones: 0,
      creadoEn: ahora,
    };

    expect(calcularPrioridad(denunciaBaja, ahora)).toBe(10);
    expect(calcularPrioridad(denunciaMedia, ahora)).toBe(20);
    expect(calcularPrioridad(denunciaAlta, ahora)).toBe(30);
  });

  it("debe sumar 2 puntos por cada confirmación (voto)", () => {
    const ahora = new Date();

    const denunciaBajaCeroVotos = {
      severidad: "baja",
      confirmaciones: 0,
      creadoEn: ahora,
    };
    const denunciaBajaCincoVotos = {
      severidad: "baja",
      confirmaciones: 5,
      creadoEn: ahora,
    };
    const denunciaBajaDiezVotos = {
      severidad: "baja",
      confirmaciones: 10,
      creadoEn: ahora,
    };

    expect(calcularPrioridad(denunciaBajaCeroVotos, ahora)).toBe(10);
    expect(calcularPrioridad(denunciaBajaCincoVotos, ahora)).toBe(20);
    expect(calcularPrioridad(denunciaBajaDiezVotos, ahora)).toBe(30);
  });

  it("debe sumar 0.5 puntos por cada hora de antigüedad del reporte", () => {
    const ahora = new Date();
    // 10 horas en el pasado
    const haceDiezHoras = new Date(ahora.getTime() - 10 * 60 * 60 * 1000);
    // 48 horas en el pasado
    const haceDosDias = new Date(ahora.getTime() - 48 * 60 * 60 * 1000);

    const denunciaDiezHoras = {
      severidad: "baja",
      confirmaciones: 0,
      creadoEn: haceDiezHoras,
    };
    const denunciaDosDias = {
      severidad: "baja",
      confirmaciones: 0,
      creadoEn: haceDosDias,
    };

    // 10 puntos de severidad + 5 puntos de antigüedad = 15
    expect(calcularPrioridad(denunciaDiezHoras, ahora)).toBe(15);
    // 10 puntos de severidad + 24 puntos de antigüedad = 34
    expect(calcularPrioridad(denunciaDosDias, ahora)).toBe(34);
  });

  it("debe combinar severidad, confirmaciones y antigüedad correctamente", () => {
    const ahora = new Date();
    // 24 horas en el pasado (12 puntos de antigüedad)
    const haceUnDia = new Date(ahora.getTime() - 24 * 60 * 60 * 1000);

    const denunciaMixta = {
      severidad: "media", // 20 puntos
      confirmaciones: 3, // 6 puntos
      creadoEn: haceUnDia, // 12 puntos
    };

    // Total: 20 + 6 + 12 = 38
    expect(calcularPrioridad(denunciaMixta, ahora)).toBe(38);
  });

  it("debe retornar la categoría de prioridad cualitativa correcta", () => {
    expect(obtenerCategoriaPrioridad(10)).toBe("baja");
    expect(obtenerCategoriaPrioridad(19.9)).toBe("baja");
    expect(obtenerCategoriaPrioridad(20)).toBe("media");
    expect(obtenerCategoriaPrioridad(39.9)).toBe("media");
    expect(obtenerCategoriaPrioridad(40)).toBe("alta");
    expect(obtenerCategoriaPrioridad(100)).toBe("alta");
  });
});
