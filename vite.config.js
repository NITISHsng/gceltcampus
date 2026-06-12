import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    // Increase the chunk size warning limit to 1000kB since three.js is naturally large
    chunkSizeWarningLimit: 1000,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'three',
              test: /node_modules[\\/]three/,
              priority: 20,
            },
            {
              name: 'gsap',
              test: /node_modules[\\/]gsap/,
              priority: 20,
            },
            {
              name: 'vendor',
              test: /node_modules/,
              priority: 10,
            }
          ]
        }
      }
    }
  }
});
