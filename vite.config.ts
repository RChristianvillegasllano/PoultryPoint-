import metadata from './package.json' with { type: 'json' }
import { statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const proxy = { '/api': 'http://127.0.0.1:8000' }

export function createConfig(target: 'web' | 'android') {
  const android = target === 'android'
  const localApk = !android && statSync(new URL('./public/PoultryPoint.apk', import.meta.url), { throwIfNoEntry: false })?.isFile()

  return defineConfig({
    plugins: [react(), tailwindcss(), {
      name: 'website-favicon',
      transformIndexHtml() {
        if (!android) return [{ tag: 'link', attrs: { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' } }]
      },
    }],
    publicDir: android ? false : 'public',
    build: { outDir: android ? 'dist-android' : 'dist' },
    resolve: {
      alias: android ? [{
        find: /^\.\/App$/,
        replacement: fileURLToPath(new URL('./src/AndroidApp.tsx', import.meta.url)),
      }] : [],
    },
    define: {
      'import.meta.env.APP_VERSION': JSON.stringify(metadata.version),
      'import.meta.env.LOCAL_APK_DOWNLOAD_URL': JSON.stringify(localApk ? '/PoultryPoint.apk' : ''),
    },
    server: {
      host: '0.0.0.0',
      port: 5173,
      cors: true,
      proxy,
    },
    preview: { proxy },
  })
}

export default createConfig('web')
