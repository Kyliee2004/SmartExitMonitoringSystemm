import { defineConfig } from 'vite'
import { copyFileSync, writeFileSync } from 'fs'
import { resolve } from 'path'

export default defineConfig({
  base: '/',
  build: {
    outDir: 'dist',
  },
  plugins: [
    {
      name: 'copy-spa-files',
      closeBundle() {
        try {
          // Copy _redirects for Netlify/Render
          copyFileSync(
            resolve(__dirname, 'public/_redirects'),
            resolve(__dirname, 'dist/_redirects')
          )
          console.log('✅ _redirects file copied to dist/')
          
          // Create 404.html that redirects to index.html for GitHub Pages/other hosts
          const html404 = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Smart Exit Monitoring System</title>
  <script>
    // Redirect to root with the path preserved
    const path = window.location.pathname;
    window.location.replace('/' + window.location.search + window.location.hash);
  </script>
</head>
<body>
  <p>Loading...</p>
</body>
</html>`
          writeFileSync(resolve(__dirname, 'dist/404.html'), html404)
          console.log('✅ 404.html file created in dist/')
        } catch (err) {
          console.error('❌ Failed to copy SPA files:', err)
        }
      }
    }
  ]
})
