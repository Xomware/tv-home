import { defineConfig } from "vitest/config";

export default defineConfig({
  // Relative asset paths so the same build loads from a .wgt or .ipk package.
  base: "./",
  build: { target: "es2020" },
  test: { environment: "node" },
});
