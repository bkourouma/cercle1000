import "dotenv/config";

import { chromium } from "@playwright/test";
import { existsSync } from "node:fs";

const BASE_URL = process.env.APP_BASE_URL ?? "http://localhost:3001";
const SYSTEM_BROWSER_PATHS = [
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
];

const accounts = [
  {
    email: "admin@cercle1000.local",
    expectedPath: "/admin",
    label: "admin",
    password: "Admin123!",
    pages: [
      "/admin",
      "/admin/candidatures",
      "/admin/membres",
      "/admin/users",
      "/admin/community",
      "/admin/referrals",
      "/admin/videos",
      "/admin/curriculum",
      "/admin/courses",
      "/admin/content",
      "/admin/blog",
      "/admin/resources",
      "/admin/newsletter",
      "/admin/offers",
      "/admin/events",
      "/admin/events/atelier-cadrage-pilote-ia"
    ]
  },
  {
    email: "awa.traore@cercle1000.local",
    expectedPath: "/dashboard",
    label: "membre",
    password: "Membre2026!",
    pages: [
      "/dashboard",
      "/courses",
      "/courses/parcours-fondations-ia",
      "/formations",
      "/library",
      "/library/checklist-audit-ia-pme",
      "/ressources",
      "/ressources/checklist-audit-ia-pme",
      "/mes-cours",
      "/communaute",
      "/evenements-membre",
      "/evenements-membre/atelier-cadrage-pilote-ia",
      "/billing",
      "/billing/history",
      "/notifications",
      "/referrals",
      "/certificates",
      "/certifications",
      "/offres-membre",
      "/parametres"
    ]
  },
  {
    email: "mariam.doumbia@cercle1000.local",
    expectedPath: "/dashboard",
    label: "membre premium",
    password: "Premium2026!",
    pages: [
      "/dashboard",
      "/courses",
      "/courses/parcours-prompts-commerciaux",
      "/formations",
      "/library",
      "/library/bibliotheque-prompts-vente",
      "/ressources",
      "/ressources/bibliotheque-prompts-vente",
      "/mes-cours",
      "/offres-membre",
      "/communaute",
      "/evenements-membre",
      "/evenements-membre/masterclass-productivite-ia-premium",
      "/billing",
      "/billing/history",
      "/notifications",
      "/referrals",
      "/certificates",
      "/certifications",
      "/parametres"
    ]
  }
];

function getPath(url: string) {
  return new URL(url).pathname;
}

async function main() {
  const executablePath = SYSTEM_BROWSER_PATHS.find((path) => existsSync(path));
  const browser = await chromium.launch({
    executablePath,
    headless: true
  });
  const results: Array<{
    email: string;
    label: string;
    loginPath: string;
    pages: Array<{ heading: string; path: string; status: number }>;
  }> = [];

  try {
    for (const account of accounts) {
      const context = await browser.newContext();
      const page = await context.newPage();
      page.setDefaultTimeout(45_000);

      await page.goto(`${BASE_URL}/connexion`, { waitUntil: "domcontentloaded" });
      const loginForm = page.locator("form").filter({ has: page.locator('input[name="password"]') });
      await loginForm.locator('input[name="email"]').fill(account.email);
      await loginForm.locator('input[name="password"]').fill(account.password);
      await Promise.all([
        page.waitForURL((url) => getPath(url.toString()) === account.expectedPath, {
          timeout: 45_000,
          waitUntil: "domcontentloaded"
        }),
        loginForm.locator('button[type="submit"]').click()
      ]);
      const loginPath = getPath(page.url());

      const visitedPages = [];
      for (const path of account.pages) {
        const response = await page.goto(`${BASE_URL}${path}`, { waitUntil: "domcontentloaded" });
        const status = response?.status() ?? 0;
        if (status >= 400 || status === 0) {
          throw new Error(`${account.label}: ${path} returned status ${status}`);
        }

        const heading =
          (await page.locator("h1").first().textContent({ timeout: 2_000 }).catch(() => null)) ??
          (await page.title());
        visitedPages.push({ heading: heading.trim(), path, status });
      }

      results.push({
        email: account.email,
        label: account.label,
        loginPath,
        pages: visitedPages
      });
      await context.close();
    }
  } finally {
    await browser.close();
  }

  console.log(JSON.stringify(results, null, 2));
}

main().catch((error) => {
  console.error("Workflow verification failed", error);
  process.exitCode = 1;
});
