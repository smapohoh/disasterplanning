import { defineConfig,loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { fileURLToPath, URL } from 'node:url'
export default defineConfig(({mode})=>{
 const env=loadEnv(mode,process.cwd(),'MOIDA_')
 const target=process.env.MOIDA_API_URL||env.MOIDA_API_URL||'http://127.0.0.1:3011'
 return {server:{proxy:{'/api':target}},preview:{proxy:{'/api':target}},plugins:[react(),tailwindcss()],resolve:{alias:{'@':fileURLToPath(new URL('./src',import.meta.url))}}}
})
