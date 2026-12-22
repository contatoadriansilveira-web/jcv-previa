// Dados e regras da demonstração: o site (agendamento) e o painel leem e gravam aqui.
// Tudo fica no navegador (localStorage). No sistema real, este arquivo vira o banco.

const CHAVE = 'jcv-a-v2'
export const SEMANA = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb']
export const SEMANA_LONGA = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado']
export const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro']
export const FORMAS = ['Pix', 'Débito', 'Crédito', 'Dinheiro']
export const PASSO = 30
export const ANTECEDENCIA = 60

const NOMES = ['Lucas Machado', 'Gabriel Becker', 'Matheus Schneider', 'Pedro Fontana', 'Rafael Zanella', 'Gustavo Pereira', 'Felipe Wagner', 'Bruno Sartori', 'Thiago Kunz', 'Eduardo Rech', 'Henrique Bassani', 'André Lopes', 'Diego Klein', 'Caio Tomasi', 'Leonardo Weber', 'Samuel Oliveira', 'Arthur Broilo', 'Daniel Foss', 'Fábio Travi', 'Igor Benetti']

const padrao = () => ({
  servicos: [
    { id: 'degrade', nome: 'Corte degradê', duracao: 60, preco: 6000, ativo: true },
    { id: 'corte-barba', nome: 'Corte + barba', duracao: 60, preco: 9000, ativo: true },
    { id: 'social', nome: 'Corte social', duracao: 30, preco: 4500, ativo: true },
    { id: 'barba', nome: 'Barba completa', duracao: 30, preco: 4500, ativo: true },
    { id: 'kids', nome: 'Corte kids', duracao: 30, preco: 4000, ativo: true },
    { id: 'luzes', nome: 'Luzes', duracao: 150, preco: 15000, ativo: true },
  ],
  // um por dia da semana, começando no domingo
  expediente: [0, 1, 2, 3, 4, 5, 6].map((d) => ({ aberto: d >= 2, abre: 540, fecha: 1200, almocoIni: 720, almocoFim: 780 })),
  marcados: [], // horários criados pelo site ou à mão
  mudancas: {}, // id do horário -> { status, forma }
  fechados: {}, // dia -> [minutos fechados à mão]
  lancamentos: [], // valores avulsos no caixa
})

let memoria = null
export function ler() {
  try {
    const t = JSON.parse(localStorage.getItem(CHAVE))
    if (t && t.servicos && t.expediente) return t
  } catch {}
  return memoria || (memoria = padrao())
}
export function gravar(fn) {
  const e = structuredClone(ler())
  fn(e)
  memoria = e
  try { localStorage.setItem(CHAVE, JSON.stringify(e)) } catch {}
  return e
}
export const recomecar = () => { memoria = null; try { localStorage.removeItem(CHAVE) } catch {} }

export const dois = (n) => String(n).padStart(2, '0')
export const ymd = (d) => `${d.getFullYear()}-${dois(d.getMonth() + 1)}-${dois(d.getDate())}`
export const data = (s) => { const [a, m, d] = s.split('-').map(Number); return new Date(a, m - 1, d) }
export const soma = (s, n) => { const d = data(s); d.setDate(d.getDate() + n); return ymd(d) }
export const hora = (m) => `${dois(Math.floor(m / 60))}:${dois(m % 60)}`
export const minutos = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5))
export const tempo = (m) => (m < 60 ? `${m} min` : `${Math.floor(m / 60)}h${m % 60 ? dois(m % 60) : ''}`)
export const reais = (c) => `R$ ${Math.round(c / 100).toLocaleString('pt-BR')}`
export const maiuscula = (t) => t.replace(/^./, (c) => c.toUpperCase())
export const porExtenso = (s) => { const d = data(s); return `${SEMANA_LONGA[d.getDay()]}, ${d.getDate()} de ${MESES[d.getMonth()]}` }
export const agoraMin = (d = new Date()) => d.getHours() * 60 + d.getMinutes()

const sorte = (t) => {
  let x = 2166136261
  for (const c of t) x = Math.imul(x ^ c.charCodeAt(0), 16777619) >>> 0
  return x
}

/* Horários fictícios de um dia: sempre os mesmos para a mesma data. */
function exemplos(e, dia) {
  const x = e.expediente[data(dia).getDay()]
  if (!x.aberto) return []
  const lista = []
  const base = padrao().servicos
  for (let m = x.abre; m < x.fecha; m += PASSO) {
    const n = sorte(`${dia} ${m}`)
    if (n % 100 >= 30) continue
    const s = base[(n >>> 8) % 19 === 0 ? 5 : (n >>> 8) % 5]
    const fim = m + s.duracao
    const noAlmoco = m < x.almocoFim && fim > x.almocoIni
    const ultimo = lista.at(-1)
    if (fim > x.fecha || noAlmoco || (ultimo && m < ultimo.ini + ultimo.duracao)) continue
    lista.push({ id: `x-${dia}-${m}`, dia, ini: m, duracao: s.duracao, servico: s.nome, preco: s.preco, nome: NOMES[(n >>> 4) % NOMES.length], origem: 'exemplo' })
  }
  return lista
}

/** Todos os horários do dia, com o status atual. Status: marcado, atendido, faltou, cancelado. */
export function doDia(dia, e = ler(), agora = new Date()) {
  const hoje = ymd(agora)
  const feitos = e.marcados.filter((h) => h.dia === dia)
  const bate = (a, b) => a.ini < b.ini + b.duracao && b.ini < a.ini + a.duracao
  return [...feitos, ...exemplos(e, dia).filter((h) => !feitos.some((f) => bate(f, h) && e.mudancas[f.id]?.status !== 'cancelado'))]
    .map((h) => {
      const passou = dia < hoje || (dia === hoje && h.ini + h.duracao <= agoraMin(agora))
      let base = 'marcado'
      // o passado fictício já foi atendido (de vez em quando alguém falta)
      if (passou && h.origem === 'exemplo') base = sorte(h.id) % 100 < 4 ? 'faltou' : 'atendido'
      const m = e.mudancas[h.id]
      const status = m?.status || base
      const forma = status === 'atendido' ? m?.forma || FORMAS[sorte(`${h.id}f`) % 4] : null
      return { ...h, status, forma }
    })
    .sort((a, b) => a.ini - b.ini)
}

const ocupa = (h) => h.status !== 'cancelado' && h.status !== 'faltou'

/** Inícios livres para um serviço de `duracao` minutos. `cliente` aplica a antecedência mínima do site. */
export function livres(dia, duracao, { cliente = false, e = ler(), agora = new Date() } = {}) {
  const x = e.expediente[data(dia).getDay()]
  const hoje = ymd(agora)
  if (!x.aberto || dia < hoje) return []
  const ocupados = doDia(dia, e, agora).filter(ocupa)
  const fechados = e.fechados[dia] || []
  const minimo = dia === hoje ? agoraMin(agora) + (cliente ? ANTECEDENCIA : 0) : 0
  const lista = []
  for (let m = x.abre; m + duracao <= x.fecha; m += PASSO) {
    const fim = m + duracao
    if (m < minimo || (m < x.almocoFim && fim > x.almocoIni)) continue
    if (ocupados.some((h) => m < h.ini + h.duracao && h.ini < fim)) continue
    if (fechados.some((f) => f >= m && f < fim)) continue
    lista.push(m)
  }
  return lista
}

export function marcar({ dia, ini, servico, nome, zap, origem }) {
  const id = `m-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`
  gravar((e) => {
    e.marcados.push({ id, dia, ini, duracao: servico.duracao, servico: servico.nome, preco: servico.preco, nome, zap, origem, criado: Date.now() })
  })
  return id
}

export const mudarStatus = (id, status, forma) => gravar((e) => {
  if (status) e.mudancas[id] = { status, forma }
  else delete e.mudancas[id]
})

/** Fecha ou reabre minutos de um dia. */
export const fechar = (dia, lista, fechado) => gravar((e) => {
  const atual = new Set(e.fechados[dia] || [])
  for (const m of lista) fechado ? atual.add(m) : atual.delete(m)
  if (atual.size) e.fechados[dia] = [...atual]
  else delete e.fechados[dia]
})

/** O que entrou no caixa entre dois dias, inclusive. */
export function caixa(de, ate, e = ler(), agora = new Date()) {
  const itens = []
  let faltas = 0, atendidos = 0
  const porDia = []
  for (let d = de; d <= ate; d = soma(d, 1)) {
    let total = 0
    for (const h of doDia(d, e, agora)) {
      if (h.status === 'faltou') faltas++
      if (h.status !== 'atendido') continue
      atendidos++
      total += h.preco
      itens.push({ id: h.id, dia: d, ini: h.ini, nome: h.nome, o: h.servico, valor: h.preco, forma: h.forma })
    }
    for (const l of e.lancamentos.filter((l) => l.dia === d)) {
      total += l.valor
      itens.push({ ...l, avulso: true })
    }
    porDia.push({ dia: d, total })
  }
  const total = porDia.reduce((t, d) => t + d.total, 0)
  const formas = FORMAS.map((f) => ({ forma: f, total: itens.filter((i) => i.forma === f).reduce((t, i) => t + i.valor, 0) }))
  return { total, itens, formas, porDia, atendidos, faltas }
}
