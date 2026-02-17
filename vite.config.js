import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  // Load correct env file based on mode
  const env = loadEnv(mode, process.cwd());

  return {
    base: env.VITE_BASE_PATH || "/",
    plugins: [react()],
  };
});