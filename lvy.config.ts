import { defineConfig } from 'lvyjs';
import postcss from 'lvyjs-plugin-postcss';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  plugins: [postcss()],
  alias: {
    entries: [{ find: '@src', replacement: fileURLToPath(new URL('./src', import.meta.url)) }]
  }
});
