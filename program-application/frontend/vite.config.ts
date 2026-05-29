import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// 스펙 11절 + GitHub Pages 하위경로 배포
// 빌드 시에만 base를 '/outreach-demo/'로 (로컬 dev는 '/' 유지 → 프록시/로컬 정상)
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/outreach-demo/' : '/',
  plugins: [react()],
  server: {
    // 외부 터널 도메인 허용 (외부 노출용)
    allowedHosts: ['.trycloudflare.com', '.loca.lt'],
    proxy: {
      '/api': { target: 'http://localhost:8080', changeOrigin: true },
    },
  },
}))
