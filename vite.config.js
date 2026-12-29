import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { greenNestApi } from './server/api.js'

export default defineConfig({
  plugins: [react(), greenNestApi()],
})
