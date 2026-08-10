import { test, expect } from "@playwright/test";
import { db } from "@tesa/db";
import fs from "fs";
import path from "path";

test.describe("Flujo Completo de Denuncia Ciudadana y Administración", () => {
  const dummyImagePath = path.join(__dirname, "dummy.jpg");

  test.beforeAll(async () => {
    // Crear un archivo de imagen temporal de prueba (un buffer JPEG de 1x1 píxeles)
    const dummyJpegBuffer = Buffer.from(
      "/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=",
      "base64",
    );
    fs.writeFileSync(dummyImagePath, dummyJpegBuffer);
  });

  test.afterAll(async () => {
    // Eliminar la imagen temporal
    if (fs.existsSync(dummyImagePath)) {
      fs.unlinkSync(dummyImagePath);
    }
  });

  test.beforeEach(async () => {
    // Limpiar la base de datos antes de cada test para asegurar determinismo
    await db.voto.deleteMany();
    await db.moderacionLog.deleteMany();
    await db.denuncia.deleteMany();
  });

  test("debe permitir crear una denuncia, confirmarla y resolverla en el panel de admin", async ({
    page,
    context,
  }) => {
    // 1. Configurar geolocalización y permisos
    await context.grantPermissions(["geolocation"]);
    await context.setGeolocation({ latitude: -27.469, longitude: -58.83 });

    // 2. Navegar a la página de inicio
    await page.goto("/");
    await expect(page).toHaveTitle(/Tesa/i);

    // 3. Capturar/Subir imagen simulando clic en el FAB de cámara
    const fileChooserPromise = page.waitForEvent("filechooser");
    // El botón FAB tiene un icono de Cámara (svg)
    await page
      .locator("button")
      .filter({ has: page.locator("svg") })
      .click();
    const fileChooser = await fileChooserPromise;
    await fileChooser.setFiles(dummyImagePath);

    // 4. Esperar el procesamiento y la redirección a la página de detalles de la denuncia
    // Dado que se simula la IA, tardará aproximadamente 1.5 - 2 segundos
    await page.waitForURL(/\/denuncia\/[0-9a-f-]+/, { timeout: 15000 });

    // 5. Verificar que la denuncia se publicó y muestra la información correcta
    await expect(page.locator("h1")).toContainText("bache", {
      ignoreCase: true,
    });
    await expect(page.locator("text=Severidad media")).toBeVisible();
    await expect(
      page.locator("text=0 vecinos confirmaron este reporte"),
    ).toBeVisible();

    // 6. Confirmar (votar) el siniestro
    const btnConfirmar = page.getByRole("button", {
      name: "Confirmar Siniestro",
    });
    await expect(btnConfirmar).toBeVisible();
    await btnConfirmar.click();

    // 7. Verificar que el voto se computó
    await expect(
      page.locator("text=1 vecinos confirmaron este reporte"),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Ya confirmaste este reporte" }),
    ).toBeDisabled();

    // Obtener la ID del reporte desde la URL para corroborar después
    const currentUrl = page.url();
    const denunciaId = currentUrl.split("/").pop();
    expect(denunciaId).toBeDefined();

    // 8. Navegar al panel de administración con el token configurado
    await page.goto(`/admin?token=test-admin-token`);

    // 9. Verificar que el reporte figura en el panel de control
    const cardDenuncia = page
      .locator("div.border")
      .filter({ has: page.locator("h3", { hasText: "bache" }) });
    await expect(cardDenuncia).toBeVisible();
    await expect(
      cardDenuncia.getByText("NUEVA", { exact: true }),
    ).toBeVisible();
    await expect(cardDenuncia.locator("text=1 confirmaciones")).toBeVisible();

    // 10. Cambiar el estado a "Derivar a cuadrilla"
    const selectEstado = cardDenuncia.locator("select");
    await selectEstado.selectOption("derivada");

    // Verificar que se actualizó el badge
    await expect(
      cardDenuncia.getByText("DERIVADA", { exact: true }),
    ).toBeVisible();

    // 11. Cambiar el estado a "Cerrar (Resuelta)"
    await selectEstado.selectOption("resuelta");

    // Verificar que se actualizó el badge a RESUELTA
    await expect(
      cardDenuncia.getByText("RESUELTA", { exact: true }),
    ).toBeVisible();
  });
});
