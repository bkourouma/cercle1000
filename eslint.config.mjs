const config = [
  {
    ignores: [
      ".next/**",
      ".specify/**",
      "docs/**",
      "node_modules/**",
      "coverage/**",
      "dist/**",
      "build/**",
      "playwright-report/**",
      "test-results/**",
      "tests/contract/fixtures/**",
      "tests/integration/fixtures/**",
      "tsconfig.tsbuildinfo",
      "public/downloads/**",
      "prisma/migrations/**"
    ]
  }
];

export default config;
