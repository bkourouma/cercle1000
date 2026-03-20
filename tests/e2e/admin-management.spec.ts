import { expect, test } from "@playwright/test";

test("admin can sign in and manage core records", async ({ page }) => {
  await page.goto("/connexion");
  await page.getByLabel("Email").fill("admin@cercle1000.local");
  await page.getByLabel("Mot de passe").fill("Admin123!");
  await page.getByRole("button", { name: "Se connecter" }).click();

  await page.goto("/admin/courses");
  await expect(page.getByRole("heading", { name: "Gestion pedagogique" })).toBeVisible();
  await page.getByLabel("Titre").fill("Masterclass Prompting");
  await page.getByLabel("Slug").fill(`masterclass-prompting-${Date.now()}`);
  await page.getByLabel("Niveau").fill("intermediate");
  await page.getByLabel("Audience tags").fill("manager,consultant");
  await page.getByLabel("Politique d'acces").fill("member");
  await page.getByLabel("Resume").fill("Session admin CRUD de verification.");
  await page.getByRole("button", { name: "Enregistrer la formation" }).click();

  await expect(page.getByText("Masterclass Prompting")).toBeVisible();
});
