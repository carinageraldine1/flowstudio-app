import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { ideasApi } from './server/ideasApi.mjs'
import { scriptApi } from './server/scriptApi.mjs'
import { uniquenessApi } from './server/uniquenessApi.mjs'
import { aiApi } from './server/aiApi.mjs'
import { editApi } from './server/editApi.mjs'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Server-side only (never sent to the browser): ANTHROPIC_API_KEY, OPENAI_API_KEY
  // or FLOW_LLM_BASE_URL (+ FLOW_LLM_API_KEY), and optional FLOW_LLM_MODEL /
  // FLOW_LLM_FAST_MODEL, for /api/ai, /api/ideas and /api/script.
  const env = { ...process.env, ...loadEnv(mode, process.cwd(), '') }
  return {
    plugins: [react(), aiApi(env), ideasApi(env), scriptApi(env), uniquenessApi(env), editApi(env)],
  }
})
