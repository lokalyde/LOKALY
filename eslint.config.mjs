import { defineConfig, globalIgnores } from 'eslint/config'
import nextVitals from 'eslint-config-next/core-web-vitals'
import nextTs from 'eslint-config-next/typescript'

// Next.js 16 removed `next lint`; ESLint runs directly (npm run lint).
const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores(['.next/**', 'out/**', 'build/**', 'next-env.d.ts', 'coverage/**', 'playwright-report/**', 'test-results/**', 'supabase/functions/**',
    // Own ESLint setup (Expo)
    'mobile/**',
    // shadcn/ui: copied as is, not edited here
    'src/components/ui/**']),
])

export default eslintConfig
