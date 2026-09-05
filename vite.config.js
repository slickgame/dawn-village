import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // The curated Genin folders already live at the project root. Treat that
  // directory as Vite's public asset source so local testing does not require
  // reorganizing or duplicating the art library.
  publicDir: 'Genin'
});
