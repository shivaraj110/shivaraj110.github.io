import { readFile, writeFile } from 'node:fs/promises'
import { createServer, defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

// After the build: render the page to static HTML and write robots.txt, sitemap.xml, llms.txt
// and llms-full.txt from the same data, so crawlers that do not run JavaScript see everything.
// A plugin rather than a separate script, so any host that runs `vite build` gets it.
function discoverable(): Plugin {
  let out = 'dist'
  return {
    name: 'discoverable',
    apply: 'build',
    configResolved(config) {
      out = config.build.outDir
    },
    async closeBundle() {
      const server = await createServer({
        configFile: false,
        plugins: [react()],
        appType: 'custom',
        logLevel: 'error',
        server: { middlewareMode: true, hmr: false, ws: false, watch: null },
        optimizeDeps: { noDiscovery: true },
      })
      try {
        const { files, head, html } = await server.ssrLoadModule('/src/prerender.tsx')
        const page = await readFile(`${out}/index.html`, 'utf8')
        const root = '<div id="root"></div>'
        if (!page.includes(root) || !page.includes('</head>')) throw new Error('index.html has no empty #root to render into')
        await writeFile(
          `${out}/index.html`,
          page.replace('</head>', () => `${head}\n  </head>`).replace(root, () => `<div id="root">${html}</div>`),
        )
        for (const [name, text] of Object.entries(files as Record<string, string>)) await writeFile(`${out}/${name}`, text)
      } finally {
        await server.close()
      }
    },
  }
}

export default defineConfig({
  plugins: [react(), discoverable()],
})
