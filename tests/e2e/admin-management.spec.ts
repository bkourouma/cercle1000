import { expect, test } from "@playwright/test";

test("admin can sign in and manage core records", async ({ page }) => {
  await page.goto("/connexion");
  await page.getByLabel("Email").fill("admin@cercle1000.local");
  await page.getByLabel("Mot de passe").fill("Admin123!");
  await page.getByRole("button", { name: "Se connecter" }).click();

  await page.goto("/admin/courses");
  await expect(page.getByRole("heading", { name: "PDF et PowerPoint pedagogiques" })).toBeVisible();
  await page.getByLabel("Titre").fill("Support Prompting");
  await page.getByLabel("Slug").fill(`support-prompting-${Date.now()}`);
  await page.getByLabel("Lien du document").fill("https://cdn.example.com/prompting.pdf");
  await page.getByLabel("Date de publication").fill("2026-04-24T08:00:00.000Z");
  await page.getByLabel("Tags metiers").fill("manager,consultant");
  await page.getByLabel("Tags thematiques").fill("prompting,atelier");
  await page.getByLabel("Description").fill("Session admin CRUD de verification.");
  await page.getByRole("button", { name: "Enregistrer le support" }).click();

  await expect(page.getByText("Support Prompting")).toBeVisible();
  await page.goto("/admin/curriculum");
  await expect(page.getByRole("heading", { name: "Gestion des cursus de formation" })).toBeVisible();
});
