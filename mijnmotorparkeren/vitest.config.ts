import { configDefaults, defineConfig } from 'vitest/config'

export default defineConfig({
  resolve: { alias: { '@': new URL('./src', import.meta.url).pathname } },
  test: {
    // Playwright specs run separately.
    exclude: [...configDefaults.exclude, 'e2e/**'],
  },
})
