// Agendamento da Versão A: serviço, dia, horário, nome e WhatsApp. Versão de teste, sem banco e sem envio.
// Escrito à mão (a fonte da Versão A não existe, só os arquivos compilados).
import { n as interop } from './rolldown-runtime-Dl_DZoUm.js'
import { C as jsxRt, w as reactFactory, i as useNavigate, r as useLocation } from './versao-Ccra9Y7O-v5.js'
import { SEMANA, SEMANA_LONGA, MESES, ler, livres as vagas, marcar, hora, tempo, ymd, lembrado, esquecer, identificar, zapEscondido } from './dados-v1.js'

const React = interop(reactFactory(), 1)
const J = jsxRt()
const h = (tag, props, ...filhos) =>
  filhos.length > 1 ? J.jsxs(tag, { ...props, children: filhos }) : J.jsx(tag, { ...props, children: filhos[0] })

const chaveDia = ymd
const porExtenso = (d) => `${SEMANA_LONGA[d.getDay()]}, ${d.getDate()} de ${MESES[d.getMonth()]}`
const livres = (d, duracao, agora) => vagas(ymd(d), duracao, { cliente: true, agora })
const preco = (c) => `R$ ${(c / 100).toLocaleString('pt-BR')}`

const mascara = (v) => {
  const n = v.replace(/\D/g, '').slice(0, 11)
  if (n.length < 3) return n
  if (n.length < 8) return `(${n.slice(0, 2)}) ${n.slice(2)}`
  return `(${n.slice(0, 2)}) ${n.slice(2, 7)} ${n.slice(7)}`
}

const CSS = `
.ag{height:calc(100svh - 32px);overflow-y:auto;background:#131313;color:#f6f4ef}
.ag-col{max-width:460px;margin:0 auto;min-height:100%;display:flex;flex-direction:column;padding:0 20px}
:where(.ag button){cursor:pointer;font:inherit;color:inherit}
.ag-topo{display:flex;align-items:center;justify-content:space-between;height:64px}
.ag-voltar{min-height:44px;font-size:15px;font-weight:600;color:#a9a59c}
.ag-passo{font-size:13px;letter-spacing:.14em;text-transform:uppercase;color:#a9a59c}
.ag-barra{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}
.ag-barra i{height:2px;background:rgba(246,244,239,.14);transition:background .4s}
.ag-barra i[data-on]{background:#d7a45a}
.ag h1{margin-top:32px;font-size:34px;line-height:1.05;letter-spacing:-.03em;font-weight:680}
.ag-sub{margin-top:10px;font-size:16px;line-height:1.4;color:#a9a59c}
.ag-miolo{animation:ag-entra .45s cubic-bezier(.16,1,.3,1) both;padding-bottom:32px}
@keyframes ag-entra{from{opacity:0;transform:translateY(12px)}}
.ag h2{margin:28px 0 12px;font-size:13px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:#d7a45a}
.ag-grade{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
.ag-botao{border:1px solid rgba(246,244,239,.16);border-radius:6px;background:#1c1b19;transition:border-color .2s,background .2s}
.ag-botao:hover{border-color:#d7a45a}
.ag-botao[aria-pressed=true]{background:#d7a45a;border-color:#d7a45a}
.ag .ag-botao[aria-pressed=true],.ag .ag-botao[aria-pressed=true] *{color:#131313}
.ag-dia{display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:96px;gap:2px}
.ag-dia b{font-size:32px;line-height:1.05;font-weight:680;font-variant-numeric:tabular-nums}
.ag-dia span{font-size:13px;color:#a9a59c}
.ag-lista{display:flex;flex-direction:column;gap:10px;margin-top:28px}
.ag-servico{display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:76px;padding:12px 18px;text-align:left}
.ag-servico b{display:block;font-size:18px;font-weight:650;letter-spacing:-.01em}
.ag-servico span{display:block;font-size:14px;color:#a9a59c}
.ag-servico em{font-style:normal;font-size:20px;font-weight:650;color:#d7a45a;white-space:nowrap}
.ag-hora{min-height:60px;font-size:19px;font-weight:600;font-variant-numeric:tabular-nums}
.ag-mais{width:100%;margin-top:20px;min-height:52px;border:1px solid rgba(246,244,239,.3);border-radius:6px;font-size:15px;font-weight:600}
.ag-resumo{margin-top:24px;border:1px solid rgba(215,164,90,.45);border-radius:6px;padding:18px 20px}
.ag-resumo strong{display:block;font-size:22px;letter-spacing:-.02em}
.ag-resumo span{display:block;margin-top:4px;font-size:16px;color:#a9a59c}
.ag label{display:block;margin-top:22px;font-size:14px;color:#a9a59c}
.ag input{display:block;width:100%;margin-top:8px;min-height:60px;padding:0 18px;border:1px solid rgba(246,244,239,.2);border-radius:6px;background:#1c1b19;color:#f6f4ef;font:600 18px inherit;font-family:inherit}
.ag input:focus{outline:none;border-color:#d7a45a}
.ag-ok{width:100%;margin-top:28px;min-height:60px;border-radius:6px;background:#d7a45a;font-size:18px;font-weight:680}
.ag .ag-ok{color:#131313}
.ag .ag-ok:disabled{opacity:.35;cursor:default}
.ag-nota{margin-top:14px;font-size:13px;text-align:center;color:#a9a59c}
.ag-folha{width:100%;max-width:500px;margin:auto auto 0;padding:26px 20px calc(20px + env(safe-area-inset-bottom));border:0;border-top:1px solid rgba(215,164,90,.45);border-radius:18px 18px 0 0;background:#1c1b19;color:#f6f4ef;animation:ag-sobe .4s cubic-bezier(.16,1,.3,1)}
.ag-folha::backdrop{background:rgba(0,0,0,.62)}
@keyframes ag-sobe{from{transform:translateY(48px);opacity:0}}
.ag .ag-folha h2{margin:0 0 18px;font-size:15px;letter-spacing:0;text-transform:none}
.ag-folha strong{display:block;font-size:28px;line-height:1.1;letter-spacing:-.025em;overflow-wrap:anywhere}
.ag-folha p{margin-top:6px;font-size:17px;color:#a9a59c}
.ag-folha .ag-quando{margin-top:16px;padding-top:16px;border-top:1px solid rgba(246,244,239,.12);font-size:15px}
.ag-folha .ag-ok{margin-top:20px}
.ag-dupla{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px}
.ag-dupla button{min-height:52px;border:1px solid rgba(246,244,239,.2);border-radius:6px;font-size:15px;font-weight:600}
@media (prefers-reduced-motion:reduce){.ag-folha{animation:none}}
.ag-selo{margin-top:56px;width:72px;height:72px;border-radius:50%;border:1px solid #d7a45a;display:grid;place-items:center;font-size:30px;color:#d7a45a}
`

export default function Agendar() {
  const navegar = useNavigate()
  const { search } = useLocation()
  const [servicos] = React.useState(() => ler().servicos.filter((x) => x.ativo))
  const [idServico, setIdServico] = React.useState(() => new URLSearchParams(search).get('servico'))
  const servico = servicos.find((s) => s.id === idServico) || null
  const duracao = servico ? servico.duracao : 30
  const [agora] = React.useState(() => new Date())
  const [passo, setPasso] = React.useState(() => (new URLSearchParams(search).get('servico') ? 2 : 1))
  const [dia, setDia] = React.useState(null)
  const [ini, setIni] = React.useState(null)
  const [quantos, setQuantos] = React.useState(12)
  const [nome, setNome] = React.useState('')
  const [zap, setZap] = React.useState('')
  const [aviso, setAviso] = React.useState('')
  const [conta, setConta] = React.useState(lembrado) // quem já marcou neste aparelho
  const [corrigindo, setCorrigindo] = React.useState(false)
  const folha = React.useRef(null)
  const topo = React.useRef(null)
  React.useEffect(() => { topo.current?.scrollTo(0, 0) }, [passo, corrigindo])
  const conferindo = passo === 4 && !!conta && !corrigindo
  React.useEffect(() => { if (conferindo) folha.current?.showModal() }, [conferindo])

  const dias = []
  for (let i = 0; i < 60 && dias.length < quantos; i++) {
    const d = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate() + i)
    if (livres(d, duracao, agora).length) dias.push(d)
  }
  const meses = [...new Set(dias.map((d) => d.getMonth()))]
  const horas = dia ? livres(dia, duracao, agora) : []
  const periodos = [['Manhã', 0, 720], ['Tarde', 720, 1080], ['Noite', 1080, 1440]]
  const pronto = nome.trim().length >= 2 && zap.replace(/\D/g, '').length === 11

  const voltar = () => (corrigindo ? setCorrigindo(false) : passo === 1 || passo === 5 ? navegar('/') : setPasso(passo - 1))

  const confirmar = (ev) => {
    ev.preventDefault()
    if (!pronto) return
    concluir({ nome: nome.trim(), zap })
  }

  const concluir = (dados, salvo) => {
    // o Jonas pode ter excluído o cadastro com esta tela aberta
    if (salvo && !lembrado()) { setConta(null); setAviso('Seus dados não estão mais salvos. Preencha de novo.'); return }
    if (!livres(dia, duracao, new Date()).includes(ini)) {
      setIni(null); setAviso('Esse horário acabou de sair. Escolha outro.'); setPasso(3)
      return
    }
    const c = salvo ? ler().clientes.find((x) => x.id === dados.id) : identificar(dados) // vale o número que o Jonas corrigiu
    marcar({ dia: ymd(dia), ini, servico, nome: dados.nome, zap: c.zap, clienteId: c.id, origem: 'site' })
    setNome(dados.nome)
    setPasso(5)
  }

  const titulo = (t, sub) => [h('h1', { key: 't' }, t), sub && h('p', { key: 's', className: 'ag-sub' }, sub)]

  let miolo
  if (passo === 1 || !servico)
    miolo = [
      ...titulo('O que vamos fazer?', 'O tempo de cada serviço fica reservado para você.'),
      h('div', { key: 'l', className: 'ag-lista' }, ...servicos.map((s) =>
        h('button', {
          key: s.id, type: 'button', className: 'ag-botao ag-servico', 'aria-pressed': s.id === idServico,
          onClick: () => { setIdServico(s.id); setDia(null); setIni(null); setAviso(''); setPasso(2) },
        },
          h('div', null, h('b', null, s.nome), h('span', null, tempo(s.duracao))),
          h('em', null, preco(s.preco))))),
    ]
  else if (passo === 2)
    miolo = [
      ...titulo('Que dia fica bom?', `${servico.nome}, ${tempo(duracao)}. Só aparecem dias com horário livre.`),
      ...meses.map((m) =>
        h('section', { key: m },
          h('h2', null, MESES[m]),
          h('div', { className: 'ag-grade' }, ...dias.filter((d) => d.getMonth() === m).map((d) =>
            h('button', {
              key: chaveDia(d), type: 'button', className: 'ag-botao ag-dia', 'aria-label': porExtenso(d),
              'aria-pressed': !!dia && chaveDia(dia) === chaveDia(d),
              onClick: () => { setDia(d); setIni(null); setAviso(''); setPasso(3) },
            },
              h('span', null, chaveDia(d) === chaveDia(agora) ? 'hoje' : SEMANA[d.getDay()]),
              h('b', null, d.getDate()),
              h('span', null, MESES[d.getMonth()].slice(0, 3))))))),
      quantos < 36 && h('button', { key: 'mais', type: 'button', className: 'ag-mais', onClick: () => setQuantos(quantos + 12) }, 'Ver mais dias'),
    ]
  else if (passo === 3)
    miolo = [
      ...titulo('Qual horário?', porExtenso(dia).replace(/^./, (c) => c.toUpperCase())),
      aviso && h('p', { key: 'a', role: 'alert', className: 'ag-sub' }, aviso),
      ...periodos.map(([rotulo, de, ate]) => {
        const lista = horas.filter((m) => m >= de && m < ate)
        return lista.length > 0 && h('section', { key: rotulo },
          h('h2', null, rotulo),
          h('div', { className: 'ag-grade' }, ...lista.map((m) =>
            h('button', {
              key: m, type: 'button', className: 'ag-botao ag-hora', 'aria-pressed': ini === m,
              onClick: () => { setIni(m); setAviso(''); setPasso(4) },
            }, hora(m)))))
      }),
    ]
  else {
    const resumo = h('div', { key: 'r', className: 'ag-resumo' },
      h('strong', null, `${porExtenso(dia).replace(/^./, (c) => c.toUpperCase())}`),
      h('span', null, `das ${hora(ini)} às ${hora(ini + duracao)}`),
      h('span', null, `${servico.nome} · ${preco(servico.preco)}`))
    const campos = [
            h('label', null, 'Nome', h('input', { value: nome, autoComplete: 'name', placeholder: 'Como podemos te chamar', onChange: (e) => setNome(e.target.value) })),
            h('label', null, 'WhatsApp', h('input', { value: zap, type: 'tel', inputMode: 'numeric', autoComplete: 'tel-national', placeholder: '(54) 99999 9999', onChange: (e) => setZap(mascara(e.target.value)) })),
    ]
    const enviar = (t) => h('button', { type: 'submit', className: 'ag-ok', disabled: !pronto }, t)
    const alerta = aviso && h('p', { key: 'a', role: 'alert', className: 'ag-sub' }, aviso)
    miolo = passo === 4
      ? [
          ...titulo('Para confirmar', conferindo ? 'Confira seus dados.' : 'Seu nome e WhatsApp.'),
          alerta,
          resumo,
          !conferindo && h('form', { key: 'f', onSubmit: confirmar }, ...campos, enviar('Confirmar horário')),
          !conferindo && h('p', { key: 'n', className: 'ag-nota' }, 'Seus dados ficam salvos neste aparelho para a próxima vez.'),
        ]
      : [
          h('div', { key: 'c', className: 'ag-selo', 'aria-hidden': true }, '✓'),
          ...titulo('Horário marcado.', `${nome.trim().split(' ')[0]}, te esperamos na JCV.`),
          resumo,
          h('p', { key: 'e', className: 'ag-sub' }, 'Av. Ernani Kroeff Fleck, 521, sala 02. São José, Canela.'),
          h('button', { key: 'ok', type: 'button', className: 'ag-ok', onClick: () => navegar('/') }, 'OK'),
          h('p', { key: 'n', className: 'ag-nota' }, 'Versão de teste: nenhuma mensagem é enviada.'),
        ]
  }

  return h('main', { className: 'ag', ref: topo },
    h('style', null, CSS),
    h('div', { className: 'ag-col' },
      h('div', { className: 'ag-topo' },
        h('button', { type: 'button', className: 'ag-voltar', onClick: voltar }, passo === 5 ? '‹ Início' : '‹ Voltar'),
        passo < 5 && h('span', { className: 'ag-passo' }, `${passo} de 4`)),
      passo < 5 && h('div', { className: 'ag-barra', 'aria-hidden': true }, ...[1, 2, 3, 4].map((n) => h('i', { key: n, 'data-on': n <= passo || undefined }))),
      h('div', { key: passo, className: 'ag-miolo' }, ...miolo)),
    conferindo && h('dialog', { ref: folha, className: 'ag-folha', 'aria-labelledby': 'ag-confere', onCancel: (e) => { e.preventDefault(); setPasso(3) } },
      h('h2', { id: 'ag-confere' }, 'Confere seus dados?'),
      h('strong', null, conta.nome),
      h('p', null, zapEscondido(conta.zap)),
      h('p', { className: 'ag-quando' }, `${servico.nome}, ${porExtenso(dia)}, ${hora(ini)}`),
      h('button', { type: 'button', className: 'ag-ok', onClick: () => concluir(conta, true) }, 'OK, marcar'),
      h('div', { className: 'ag-dupla' },
        h('button', { type: 'button', onClick: () => { setNome(conta.nome); setZap(conta.zap); setCorrigindo(true) } }, 'Corrigir'),
        h('button', { type: 'button', onClick: () => { esquecer(); setConta(null); setNome(''); setZap('') } }, 'Não sou eu'))))
}
