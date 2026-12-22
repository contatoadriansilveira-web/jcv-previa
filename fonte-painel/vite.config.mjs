// Compilar: NODE_MODULES=<pasta node_modules com vite e react> node <NODE_MODULES>/vite/bin/vite.js build fonte-painel
// (as dependências são as mesmas do repositório bitomo-tech/jcv-sistema)
import path from 'node:path'

const nm = process.env.NODE_MODULES
const alias = nm ? ['react-dom', 'react'].map((n) => ({ find: new RegExp(`^${n}(?=/|$)`), replacement: path.join(nm, n) })) : []

// a fonte Instrument Sans vem do CSS que a Versão A já tem em ../assets
const fonte = { name: 'fonte-da-pagina', transformIndexHtml: () => [{ tag: 'link', attrs: { rel: 'stylesheet', href: './fontes.css' }, injectTo: 'head' }, { tag: 'script', attrs: { src: '../assets/guia-v1.js', defer: true }, injectTo: 'body' }] }

export default {
  base: './',
  resolve: { alias },
  plugins: [fonte],
  build: { outDir: '../painel', emptyOutDir: true },
}
