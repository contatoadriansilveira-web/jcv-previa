// Atalhos da apresentação: abre a tela pedida no endereço (#avaliacoes, #agendar) e mostra o caminho de volta ao guia.
;(() => {
  const telas = ['inicio', 'servicos', 'cortes', 'sobre', 'avaliacoes', 'como-chegar']
  const alvo = location.hash.slice(1)
  let veioDoGuia = false
  try { veioDoGuia = sessionStorage.getItem('jcv-guia') === '1' } catch {}
  if (veioDoGuia) {
    const painel = document.getElementById('painel')
    const a = document.createElement('a')
    a.href = painel ? '../jonas/' : 'jonas/'
    a.textContent = '‹ Todas as telas'
    a.style.cssText = 'position:fixed;z-index:90;right:8px;top:3px;padding:4px 12px;border-radius:99px;background:#f6f4ef;color:#131313;font:600 13px/1.2 system-ui,sans-serif;text-decoration:none;box-shadow:0 4px 16px rgb(0 0 0/.4);white-space:nowrap'
    document.body.append(a)
  }
  if (!alvo || document.getElementById('painel')) return
  let tentativas = 0
  const ir = () => {
    if (alvo === 'agendar') {
      const botao = [...document.querySelectorAll('a')].find((a) => /Reservar|Agendar/.test(a.textContent))
      if (botao) return botao.click()
    } else {
      const i = telas.indexOf(alvo)
      if (i < 0) return
      const pontos = document.querySelectorAll('nav[aria-label="Telas"] button')
      if (pontos.length) return pontos[i].click()
      const secao = document.getElementById(alvo)
      if (secao) return secao.scrollIntoView()
    }
    if (++tentativas < 50) setTimeout(ir, 100)
  }
  addEventListener('load', () => setTimeout(ir, 300))
})()
