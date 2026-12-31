import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tw from "@tailwindcss/vite";
import path from "node:path";
export default defineConfig({ plugins: [react(), tw()], resolve: { alias: { "@": path.resolve(import.meta.dirname, "src") } } });
