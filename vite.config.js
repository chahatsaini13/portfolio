import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Vite config: the React plugin gives us JSX + fast refresh. That's all we need.
export default defineConfig({
  plugins: [react()],
});
