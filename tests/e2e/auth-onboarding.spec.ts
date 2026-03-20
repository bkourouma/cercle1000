import { expect, test } from "@playwright/test";

test("visitor can register, verify, and sign in", async ({ page }) => {
  const uniqueEmail = `test-${Date.now()}@example.com`;

  await page.goto("/inscription");
  await page.getByLabel("Prenom").fill("Awa");
  await page.getByLabel("Nom").fill("Traore");
  await page.getByLabel("Email").fill(uniqueEmail);
  await page.getByLabel("Mot de passe").fill("Password123!");
  await page.getByLabel("Pays").fill("Cote d'Ivoire");
  await page.getByLabel("Profession").fill("Consultante");
  await page.getByLabel("Niveau en IA").fill("debutant");
  await page.getByLabel("Objectif principal").fill("Automatiser mes processus");
  await page.getByLabel("Langue preferee").fill("fr");
  await page.getByRole("button", { name: "Creer mon compte" }).click();

  await expect(page.getByRole("heading", { name: "Activez votre compte" })).toBeVisible();
  await page.getByRole("link", { name: "Verifier mon compte" }).click();

  await expect(page).toHaveURL(/\/connexion/);
  await page.getByLabel("Email").fill(uniqueEmail);
  await page.getByLabel("Mot de passe").fill("Password123!");
  await page.getByRole("button", { name: "Se connecter" }).click();

  await expect(page).toHaveURL(/\/dashboard/);
  await expect(page.getByText("Dashboard membre")).toBeVisible();
});
