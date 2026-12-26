import {defineConfig} from 'vite';

// The portfolio, and the CV as a page of its own at /cv (see vercel.json).
export default defineConfig({
  build: {rollupOptions: {input: ['index.html', 'cv.html']}}
});
