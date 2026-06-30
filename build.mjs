import { build } from 'vite'

try {
  await build({
    root: import.meta.dirname,
    base: '/',
    build: { outDir: 'dist', assetsDir: 'assets' },
  })
  console.log('BUILD SUCCESS')
} catch (e) {
  console.error('BUILD FAILED:', e.message)
  process.exit(1)
}
