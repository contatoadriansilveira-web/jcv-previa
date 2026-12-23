// Painel do barbeiro da Versão A: agenda, clientes, caixa e ajustes. Compilado para ../painel (ver vite.config.mjs).
import { StrictMode, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import * as D from '../assets/dados-v1.js'
import './painel.css'

const curto = (s) => { const d = D.data(s); return `${d.getDate()} ${D.MESES[d.getMonth()].slice(0, 3)}` }
const primeiro = (n) => n.split(' ')[0]

/* ---------- peças ---------- */
function Folha({ titulo, sub, fechar, children }) {
  const ref = useRef(null)
  useEffect(() => { ref.current.showModal() }, [])
  return (
    <dialog ref={ref} className="folha" onClose={fechar} onClick={(e) => e.target === ref.current && fechar()}>
      <div className="folha-miolo">
        <i className="alca" aria-hidden />
        <div className="folha-topo">
          <div><h2>{titulo}</h2>{sub && <p>{sub}</p>}</div>
          <button className="x" onClick={fechar} aria-label="Fechar">✕</button>
        </div>
        {children}
      </div>
    </dialog>
  )
}

const Segmentos = ({ opcoes, valor, mudar, rotulo }) => (
  <div className="seg" role="group" aria-label={rotulo}>
    {opcoes.map(([v, t]) => <button key={v} aria-pressed={v === valor} onClick={() => mudar(v)}>{t}</button>)}
  </div>
)

/* ---------- agenda ---------- */
function Agenda({ e, agora, abrir, avisar }) {
  const hoje = D.ymd(agora)
  const [dia, setDia] = useState(hoje)
  const x = e.expediente[D.data(dia).getDay()]
  const lista = D.doDia(dia, e, agora).filter((h) => h.status !== 'cancelado')
  const fechados = e.fechados[dia] || []
  const min = D.agoraMin(agora)
  const vagas = D.livres(dia, D.PASSO, { e, agora })
  const proximo = D.doDia(hoje, e, agora).find((h) => h.status === 'marcado' && h.ini + h.duracao > min)
  const novos = e.marcados.filter((h) => h.origem === 'site' && !e.mudancas[h.id])

  // linha do tempo: horários, vagas, horas fechadas e almoço, em ordem
  const linhas = [
    ...lista.map((h) => ({ m: h.ini, tipo: 'h', h })),
    ...vagas.map((m) => ({ m, tipo: 'livre' })),
    ...fechados.filter((m) => dia >= hoje && !lista.some((h) => m >= h.ini && m < h.ini + h.duracao)).map((m) => ({ m, tipo: 'fechada' })),
    ...(x.aberto && x.almocoFim > x.almocoIni ? [{ m: x.almocoIni, tipo: 'almoco' }] : []),
  ].sort((a, b) => a.m - b.m)

  const fecharDia = () => {
    D.fechar(dia, vagas, true)
    avisar(`${vagas.length} horários fechados. Saíram do site.`, () => D.fechar(dia, vagas, false))
  }

  return (
    <>
      <header className="titulo">
        <p>{D.maiuscula(D.porExtenso(dia))}</p>
        <h1>{dia === hoje ? 'Hoje' : 'Agenda'}</h1>
      </header>

      <div className="dias">
        {Array.from({ length: 17 }, (_, i) => D.soma(hoje, i - 2)).map((d) => (
          <button key={d} aria-pressed={d === dia} data-fechado={!e.expediente[D.data(d).getDay()].aberto || undefined} onClick={() => setDia(d)}
            ref={d === hoje ? (el) => el && !el.dataset.visto && (el.dataset.visto = 1, el.parentNode.scrollLeft = el.offsetLeft - el.parentNode.offsetLeft) : null}>
            <span>{d === hoje ? 'hoje' : D.SEMANA[D.data(d).getDay()]}</span>
            <b>{D.data(d).getDate()}</b>
          </button>
        ))}
      </div>

      {dia === hoje && (
        proximo ? (
          <button className="proximo" onClick={() => abrir({ tipo: 'horario', h: proximo })}>
            <span className="olho">{proximo.ini <= min ? 'Na cadeira agora' : 'Próximo'}</span>
            <strong>{proximo.nome}</strong>
            <span>{D.hora(proximo.ini)} às {D.hora(proximo.ini + proximo.duracao)} · {proximo.servico}</span>
          </button>
        ) : (
          <div className="proximo"><span className="olho">Próximo</span><strong>Nada marcado</strong><span>Sem mais horários hoje.</span></div>
        )
      )}

      {novos.length > 0 && (
        <button className="novo" onClick={() => { setDia(novos.at(-1).dia); abrir({ tipo: 'horario', h: D.doDia(novos.at(-1).dia).find((h) => h.id === novos.at(-1).id) }) }}>
          <i aria-hidden />{novos.length === 1 ? `${primeiro(novos[0].nome)} marcou pelo site` : `${novos.length} horários novos pelo site`}<span>Ver</span>
        </button>
      )}

      {!x.aberto ? (
        <div className="vazio"><strong>Fechado neste dia</strong><span>Para abrir, mude o horário em Ajustes.</span></div>
      ) : (
        <ol className="linha">
          {linhas.map((l) => (
            <li key={`${l.tipo}${l.m}`}>
              <time>{D.hora(l.m)}</time>
              {l.tipo === 'h' && (
                <button className="cartao" data-status={l.h.status} onClick={() => abrir({ tipo: 'horario', h: l.h })}>
                  <span><strong>{l.h.nome}</strong><small>{l.h.servico} · {D.tempo(l.h.duracao)}</small></span>
                  <em>{l.h.status === 'atendido' ? `✓ ${D.reais(l.h.preco)}` : l.h.status === 'faltou' ? 'Faltou' : D.reais(l.h.preco)}</em>
                </button>
              )}
              {l.tipo === 'livre' && <button className="vaga" onClick={() => abrir({ tipo: 'vaga', dia, ini: l.m })}><span>Livre</span><b aria-hidden>+</b></button>}
              {l.tipo === 'fechada' && <button className="vaga fechada" onClick={() => { D.fechar(dia, [l.m], false); avisar(`${D.hora(l.m)} voltou para o site.`) }}><span>Fechado</span><small>Reabrir</small></button>}
              {l.tipo === 'almoco' && <div className="almoco">Almoço até {D.hora(x.almocoFim)}</div>}
            </li>
          ))}
        </ol>
      )}

      {vagas.length > 0 && <button className="secundario" onClick={fecharDia}>{dia === hoje ? 'Fechar o resto de hoje' : 'Fechar o dia'}</button>}
      <button className="principal flutua" onClick={() => abrir({ tipo: 'vaga', dia: dia < hoje ? hoje : dia })}>+ Marcar</button>
    </>
  )
}

/* ---------- folhas da agenda ---------- */
function FolhaHorario({ h, abrir, fechar, avisar }) {
  const [pagando, setPagando] = useState(false)
  const futuro = h.dia > D.ymd(new Date())
  const mudar = (status, forma, texto) => {
    const antes = D.ler().mudancas[h.id]
    D.mudarStatus(h.id, status, forma)
    fechar()
    avisar(texto, () => D.mudarStatus(h.id, antes?.status, antes?.forma))
  }
  return (
    <Folha titulo={h.nome} sub={`${D.maiuscula(D.porExtenso(h.dia))}, ${D.hora(h.ini)} às ${D.hora(h.ini + h.duracao)}`} fechar={fechar}>
      <dl className="ficha">
        <div><dt>Serviço</dt><dd>{h.servico}</dd></div>
        <div><dt>Valor</dt><dd>{D.reais(h.preco)}</dd></div>
        {h.zap && <div><dt>WhatsApp</dt><dd>{h.zap}</dd></div>}
        {h.status === 'atendido' && <div><dt>Pago em</dt><dd>{h.forma}</dd></div>}
      </dl>
      {pagando ? (
        <>
          <p className="rotulo">Como pagou?</p>
          <div className="grade2">{D.FORMAS.map((f) => <button key={f} className="opcao" onClick={() => mudar('atendido', f, `${primeiro(h.nome)} pagou ${D.reais(h.preco)}, ${f}.`)}>{f}</button>)}</div>
        </>
      ) : h.status === 'marcado' ? (
        <>
          {!futuro && <button className="principal" onClick={() => setPagando(true)}>Atendido</button>}
          <div className={futuro ? 'grade2 uma' : 'grade2'}>
            {!futuro && <button className="opcao" onClick={() => mudar('faltou', null, `${primeiro(h.nome)} faltou. O horário ficou livre.`)}>Faltou</button>}
            <button className="opcao perigo" onClick={() => mudar('cancelado', null, `Horário de ${primeiro(h.nome)} cancelado.`)}>Cancelar horário</button>
          </div>
        </>
      ) : (
        <button className="secundario" onClick={() => mudar('marcado', null, 'Voltou para marcado.')}>Desfazer “{h.status}”</button>
      )}
      {h.clienteId && !pagando && <button className="secundario" onClick={() => abrir({ tipo: 'cliente', id: h.clienteId })}>Ver cliente</button>}
    </Folha>
  )
}

function FolhaVaga({ e, dia: inicial, ini: escolhido, cliente: daFicha, agora, fechar, avisar }) {
  const hoje = D.ymd(agora)
  const [dia, setDia] = useState(inicial)
  const [servico, setServico] = useState(null)
  const [ini, setIni] = useState(escolhido ?? null)
  const [nome, setNome] = useState(daFicha?.nome || '')
  const [cliente, setCliente] = useState(daFicha || null)
  const sugestoes = !cliente && nome.trim().length > 1 ? D.buscarClientes(nome, e).slice(0, 3) : []
  const vagas = servico ? D.livres(dia, servico.duracao, { e, agora }) : []
  const salvar = (ev) => {
    ev.preventDefault()
    const id = D.marcar({ dia, ini, servico, nome: nome.trim() || 'Cliente sem nome', zap: cliente?.zap, clienteId: cliente?.id, origem: 'balcao' })
    fechar()
    avisar(`Marcado às ${D.hora(ini)}.`, () => D.mudarStatus(id, 'cancelado'))
  }
  return (
    <Folha titulo="Marcar cliente" sub={escolhido != null ? `${D.maiuscula(D.porExtenso(dia))}, ${D.hora(escolhido)}` : D.maiuscula(D.porExtenso(dia))} fechar={fechar}>
      <form onSubmit={salvar}>
        {escolhido == null && (
          <label className="campo">Dia<input type="date" value={dia} min={hoje} required onChange={(ev) => { if (ev.target.value) { setDia(ev.target.value); setIni(null) } }} /></label>
        )}
        <p className="rotulo">Serviço</p>
        <div className="grade2">
          {e.servicos.filter((s) => s.ativo).map((s) => {
            const cabe = escolhido == null || D.livres(dia, s.duracao, { e, agora }).includes(escolhido)
            return (
              <button type="button" key={s.id} className="opcao" disabled={!cabe} aria-pressed={servico?.id === s.id} onClick={() => { setServico(s); if (escolhido == null) setIni(null) }}>
                <b>{s.nome}</b><small>{cabe ? `${D.tempo(s.duracao)} · ${D.reais(s.preco)}` : 'Não cabe aqui'}</small>
              </button>
            )
          })}
        </div>
        {escolhido == null && servico && (
          <>
            <p className="rotulo">Horário</p>
            {vagas.length ? <div className="grade4">{vagas.map((m) => <button type="button" key={m} className="opcao" aria-pressed={ini === m} onClick={() => setIni(m)}>{D.hora(m)}</button>)}</div> : <p className="dica">Sem espaço neste dia para esse serviço.</p>}
          </>
        )}
        <label className="campo">Cliente<input value={nome} autoComplete="off" onChange={(ev) => { setNome(ev.target.value); setCliente(null) }} placeholder="Nome, opcional" /></label>
        {cliente && <p className="dica ligado">✓ Da lista de clientes · {cliente.zap || 'sem WhatsApp'}</p>}
        {sugestoes.length > 0 && (
          <ul className="grupo sugestoes" aria-label="Clientes da lista">
            {sugestoes.map((c) => <li key={c.id}><button type="button" className="linha-valor toque" onClick={() => { setCliente(c); setNome(c.nome) }}><span><strong>{c.nome}</strong><small>{c.zap || 'Sem WhatsApp'}</small></span><i aria-hidden>+</i></button></li>)}
          </ul>
        )}
        <button className="principal" disabled={!servico || ini == null || !vagas.includes(ini)}>Marcar</button>
        {escolhido != null && (
          <button type="button" className="secundario" onClick={() => { D.fechar(dia, [escolhido], true); fechar(); avisar(`${D.hora(escolhido)} fechado. Saiu do site.`, () => D.fechar(dia, [escolhido], false)) }}>Fechar este horário</button>
        )}
      </form>
    </Folha>
  )
}

/* ---------- clientes ---------- */
function Clientes({ e, abrir }) {
  const [busca, setBusca] = useState('')
  const lista = D.buscarClientes(busca, e)
  return (
    <>
      <header className="titulo"><p>{e.clientes.length} {e.clientes.length === 1 ? 'pessoa' : 'pessoas'} na lista</p><h1>Clientes</h1></header>
      <label className="campo busca"><span className="oculto">Buscar cliente</span><input type="search" value={busca} onChange={(ev) => setBusca(ev.target.value)} placeholder="Buscar nome ou WhatsApp" /></label>
      {lista.length ? (
        <ul className="grupo">
          {lista.map((c) => (
            <li key={c.id}>
              <button className="linha-valor toque" onClick={() => abrir({ tipo: 'cliente', id: c.id })}>
                <span><strong>{c.nome}</strong><small>{c.zap || 'Sem WhatsApp'}</small></span>
                <i aria-hidden>›</i>
              </button>
            </li>
          ))}
        </ul>
      ) : <div className="vazio"><strong>{busca.trim() ? 'Ninguém com esse nome' : 'Nenhum cliente ainda'}</strong><span>Toque em Novo cliente para criar.</span></div>}
      <button className="principal flutua" onClick={() => abrir({ tipo: 'editar' })}>+ Novo cliente</button>
    </>
  )
}

const quando = (h) => `${curto(h.dia)}, ${D.hora(h.ini)}`

function FolhaCliente({ e, id, agora, abrir, fechar, avisar }) {
  const c = e.clientes.find((c) => c.id === id)
  const [certo, setCerto] = useState(false)
  if (!c) return null
  const { ultima, proxima } = D.visitas(id, e, agora)
  const excluir = () => {
    if (!certo) return setCerto(true)
    const desfazer = D.excluirCliente(id)
    fechar()
    avisar(`${primeiro(c.nome)} saiu da lista.`, desfazer)
  }
  return (
    <Folha titulo={c.nome} sub={{ site: 'Chegou pelo site', jonas: 'Criado no painel' }[c.origem]} fechar={fechar}>
      <dl className="ficha">
        <div><dt>WhatsApp</dt><dd>{c.zap || 'Não informado'}</dd></div>
        <div><dt>Próximo horário</dt><dd>{proxima ? quando(proxima) : 'Nenhum'}</dd></div>
        <div><dt>Última visita</dt><dd>{ultima ? quando(ultima) : 'Nenhuma recente'}</dd></div>
      </dl>
      <button className="principal" onClick={() => abrir({ tipo: 'vaga', dia: D.ymd(agora), cliente: c })}>Marcar horário</button>
      <div className="grade2">
        <button className="opcao" onClick={() => abrir({ tipo: 'editar', c })}>Editar</button>
        <button className="opcao perigo" onClick={excluir}>{certo ? 'Confirmar exclusão' : 'Excluir'}</button>
      </div>
      {certo && <p className="dica" role="status">Apaga nome e WhatsApp da lista. {proxima ? `O horário de ${quando(proxima)} continua na agenda.` : 'O que já entrou no caixa continua lá.'}</p>}
    </Folha>
  )
}

function FolhaEditarCliente({ c, fechar, avisar }) {
  const [nome, setNome] = useState(c?.nome || '')
  const [zap, setZap] = useState(c?.zap || '')
  const outro = D.repetido({ id: c?.id, zap })
  const pronto = nome.trim().length > 1 && D.digitos(zap).length === 11 && !outro
  const salvar = (ev) => {
    ev.preventDefault()
    if (!pronto) return
    D.salvarCliente({ id: c?.id, nome: nome.trim(), zap })
    fechar()
    avisar(c ? 'Cliente atualizado.' : `${primeiro(nome.trim())} entrou na lista.`)
  }
  return (
    <Folha titulo={c ? 'Editar cliente' : 'Novo cliente'} fechar={fechar}>
      <form onSubmit={salvar}>
        <label className="campo">Nome<input value={nome} autoComplete="off" onChange={(ev) => setNome(ev.target.value)} required /></label>
        <label className="campo">WhatsApp<input value={zap} type="tel" inputMode="numeric" autoComplete="off" placeholder="(54) 99999 9999" onChange={(ev) => setZap(D.mascaraZap(ev.target.value))} required /></label>
        {outro && <p className="dica erro" role="alert">{outro.nome} já usa esse WhatsApp.</p>}
        <button className="principal" disabled={!pronto}>Salvar</button>
      </form>
    </Folha>
  )
}

/* ---------- caixa ---------- */
function periodo(tipo, recuo, hoje) {
  if (tipo === 'dia') { const d = D.soma(hoje, -recuo); return [d, d] }
  if (tipo === 'semana') {
    const seg = D.soma(hoje, -((D.data(hoje).getDay() + 6) % 7) - 7 * recuo)
    return [seg, D.soma(seg, 6)]
  }
  const h = D.data(hoje)
  return [D.ymd(new Date(h.getFullYear(), h.getMonth() - recuo, 1)), D.ymd(new Date(h.getFullYear(), h.getMonth() - recuo + 1, 0))]
}

function Caixa({ e, agora, abrir, avisar }) {
  const hoje = D.ymd(agora)
  const [tipo, setTipo] = useState('dia')
  const [recuo, setRecuo] = useState(0)
  const [barra, setBarra] = useState(null)
  const [de, ate] = periodo(tipo, recuo, hoje)
  const c = D.caixa(de, ate, e, agora)

  // comparação com o período anterior, até o mesmo ponto
  const [ade, aate] = periodo(tipo, recuo + (tipo === 'dia' ? 7 : 1), hoje)
  const corridos = Math.round((D.data(ate > hoje ? hoje : ate) - D.data(de)) / 864e5)
  const limite = D.soma(ade, corridos)
  const anterior = D.caixa(ade, limite < aate ? limite : aate, e, agora)
  const dif = c.total - anterior.total

  const nome = tipo === 'dia' ? (recuo === 0 ? 'Hoje' : recuo === 1 ? 'Ontem' : D.maiuscula(D.porExtenso(de)))
    : tipo === 'semana' ? `${curto(de)} a ${curto(ate)}` : D.maiuscula(D.MESES[D.data(de).getMonth()])
  const maior = Math.max(1, ...c.porDia.map((d) => d.total))
  const forte = c.porDia.reduce((a, b) => (b.total > a.total ? b : a), c.porDia[0])
  const sel = c.porDia.find((d) => d.dia === barra) || forte
  const itens = [...c.itens].reverse()

  const tirar = (i) => {
    if (i.avulso) {
      D.gravar((x) => { x.lancamentos = x.lancamentos.filter((l) => l.id !== i.id) })
      avisar(`${D.reais(i.valor)} fora do caixa.`, () => D.gravar((x) => { x.lancamentos.push(i) }))
    } else {
      const antes = D.ler().mudancas[i.id]
      D.mudarStatus(i.id, 'cancelado')
      avisar(`${D.reais(i.valor)} fora do caixa.`, () => D.mudarStatus(i.id, antes?.status || 'atendido', i.forma))
    }
  }

  return (
    <>
      <header className="titulo"><p>{nome}</p><h1>Caixa</h1></header>
      <Segmentos rotulo="Período" opcoes={[['dia', 'Dia'], ['semana', 'Semana'], ['mes', 'Mês']]} valor={tipo} mudar={(v) => { setTipo(v); setRecuo(0); setBarra(null) }} />

      <div className="total">
        <strong>{D.reais(c.total)}</strong>
        <span data-sinal={dif >= 0 ? 'mais' : 'menos'}>{dif >= 0 ? '▲' : '▼'} {D.reais(Math.abs(dif))} {dif >= 0 ? 'a mais' : 'a menos'} que {tipo === 'dia' ? (D.data(de).getDay() % 6 ? 'na ' : 'no ') + D.SEMANA_LONGA[D.data(de).getDay()] + ' anterior' : tipo === 'semana' ? 'na semana anterior' : 'no mês anterior'}</span>
      </div>
      <div className="passar">
        <button onClick={() => { setRecuo(recuo + 1); setBarra(null) }}>‹ Anterior</button>
        <button disabled={!recuo} onClick={() => { setRecuo(recuo - 1); setBarra(null) }}>Seguinte ›</button>
      </div>

      {tipo !== 'dia' && sel && (
        <figure className="grafico">
          <figcaption><b>{D.reais(sel.total)}</b> {D.porExtenso(sel.dia)}{sel.dia === forte.dia && ', o mais forte'}</figcaption>
          <div className="barras" data-mes={tipo === 'mes' || undefined}>
            {c.porDia.map((d) => (
              <button key={d.dia} aria-label={`${D.porExtenso(d.dia)}: ${D.reais(d.total)}`} aria-pressed={d.dia === sel.dia} onClick={() => setBarra(d.dia)}>
                <i style={{ height: `${(d.total / maior) * 100}%` }} />
                <span>{tipo === 'semana' ? D.SEMANA[D.data(d.dia).getDay()] : D.data(d.dia).getDate() % 5 === 0 || D.data(d.dia).getDate() === 1 ? D.data(d.dia).getDate() : ''}</span>
              </button>
            ))}
          </div>
        </figure>
      )}

      <div className="trio">
        <div><b>{c.atendidos}</b><span>atendimentos</span></div>
        <div><b>{c.atendidos ? D.reais(c.total / c.atendidos) : 'R$ 0'}</b><span>por cliente</span></div>
        <div><b>{c.faltas}</b><span>{c.faltas === 1 ? 'falta' : 'faltas'}</span></div>
      </div>

      <h3>Como entrou</h3>
      <ul className="grupo">
        {c.formas.map((f) => <li key={f.forma} className="linha-valor"><span>{f.forma}</span><b>{D.reais(f.total)}</b></li>)}
      </ul>

      {tipo === 'dia' && (
        <>
          <h3>O que entrou</h3>
          {itens.length ? (
            <ul className="grupo">
              {itens.map((i) => (
                <li key={i.id} className="linha-valor">
                  <span><strong>{i.nome || i.o}</strong><small>{i.nome ? `${i.o} · ` : ''}{i.forma}</small></span>
                  <b>{D.reais(i.valor)}</b>
                  <button className="tirar" aria-label={`Tirar ${D.reais(i.valor)} de ${i.nome || i.o}`} onClick={() => tirar(i)}>Tirar</button>
                </li>
              ))}
            </ul>
          ) : <div className="vazio"><strong>Nada ainda</strong><span>O que for atendido aparece aqui.</span></div>}
        </>
      )}
      <button className="principal flutua" onClick={() => abrir({ tipo: 'valor', dia: tipo === 'dia' ? de : hoje })}>+ Adicionar</button>
    </>
  )
}

function FolhaValor({ e, dia, fechar, avisar }) {
  const [o, setO] = useState('')
  const [valor, setValor] = useState('')
  const centavos = Math.round(Number(valor.replace(',', '.')) * 100)
  const lancar = (forma) => {
    const id = `l-${Date.now().toString(36)}`
    D.gravar((x) => { x.lancamentos.push({ id, dia, o: o.trim() || 'Outro valor', valor: centavos, forma }) })
    fechar()
    avisar(`${D.reais(centavos)} no caixa, ${forma}.`, () => D.gravar((x) => { x.lancamentos = x.lancamentos.filter((l) => l.id !== id) }))
  }
  return (
    <Folha titulo="Adicionar no caixa" sub={D.maiuscula(D.porExtenso(dia))} fechar={fechar}>
      <div className="grade2">
        {e.servicos.filter((s) => s.ativo).map((s) => (
          <button key={s.id} className="opcao" aria-pressed={o === s.nome} onClick={() => { setO(s.nome); setValor(String(s.preco / 100)) }}><b>{s.nome}</b><small>{D.reais(s.preco)}</small></button>
        ))}
      </div>
      <label className="campo">O que foi<input value={o} onChange={(ev) => setO(ev.target.value)} placeholder="Ex.: pomada" /></label>
      <label className="campo">Valor em reais<input inputMode="decimal" value={valor} onChange={(ev) => setValor(ev.target.value.replace(/[^\d,.]/g, ''))} placeholder="0" /></label>
      <p className="rotulo">Toque em como entrou</p>
      <div className="grade2">{D.FORMAS.map((f) => <button key={f} className="opcao ouro" disabled={!(centavos > 0)} onClick={() => lancar(f)}>{f}</button>)}</div>
    </Folha>
  )
}

/* ---------- ajustes ---------- */
function Ajustes({ e, abrir, avisar }) {
  const dia = (i, campo, v) => D.gravar((x) => { x.expediente[i][campo] = v })
  const [certo, setCerto] = useState(false)
  return (
    <>
      <header className="titulo"><p>O que muda aqui, muda no site</p><h1>Ajustes</h1></header>

      <h3>Serviços</h3>
      <ul className="grupo">
        {e.servicos.map((s) => (
          <li key={s.id}>
            <button className="linha-valor toque" data-apagado={!s.ativo || undefined} onClick={() => abrir({ tipo: 'servico', s })}>
              <span><strong>{s.nome}</strong><small>{D.tempo(s.duracao)}{!s.ativo && ' · fora do site'}</small></span>
              <b>{D.reais(s.preco)}</b><i aria-hidden>›</i>
            </button>
          </li>
        ))}
      </ul>
      <button className="secundario" onClick={() => abrir({ tipo: 'servico' })}>+ Novo serviço</button>

      <h3>Horário de funcionamento</h3>
      <ul className="grupo">
        {[1, 2, 3, 4, 5, 6, 0].map((i) => {
          const x = e.expediente[i]
          const nome = D.maiuscula(D.SEMANA_LONGA[i])
          const campo = (rotulo, k) => (
            <label>{rotulo}<input type="time" step="1800" value={D.hora(x[k])} onChange={(ev) => ev.target.value && dia(i, k, D.minutos(ev.target.value))} /></label>
          )
          return (
            <li key={i} className="dia-cfg">
              <label className="liga"><span>{nome}</span><small>{x.aberto ? '' : 'Fechado'}</small><input type="checkbox" role="switch" checked={x.aberto} onChange={(ev) => dia(i, 'aberto', ev.target.checked)} /></label>
              {x.aberto && <div className="horas">{campo('Abre', 'abre')}{campo('Fecha', 'fecha')}{campo('Almoço de', 'almocoIni')}{campo('até', 'almocoFim')}</div>}
            </li>
          )
        })}
      </ul>

      <h3>Demonstração</h3>
      <button className="secundario" onClick={() => { if (!certo) return setCerto(true); D.recomecar(); setCerto(false); avisar('Demonstração recomeçada.') }}>
        {certo ? 'Toque de novo para apagar tudo' : 'Recomeçar demonstração'}
      </button>
    </>
  )
}

function FolhaServico({ s, fechar, avisar }) {
  const [nome, setNome] = useState(s?.nome || '')
  const [preco, setPreco] = useState(s ? String(s.preco / 100) : '')
  const [duracao, setDuracao] = useState(s?.duracao || 30)
  const [ativo, setAtivo] = useState(s?.ativo ?? true)
  const centavos = Math.round(Number(preco.replace(',', '.')) * 100)
  const salvar = (ev) => {
    ev.preventDefault()
    const novo = { id: s?.id || `s-${Date.now().toString(36)}`, nome: nome.trim(), preco: centavos, duracao, ativo }
    D.gravar((x) => { const i = x.servicos.findIndex((v) => v.id === novo.id); i < 0 ? x.servicos.push(novo) : (x.servicos[i] = novo) })
    fechar()
    avisar(`${novo.nome} salvo. O site já mostra.`)
  }
  return (
    <Folha titulo={s ? 'Editar serviço' : 'Novo serviço'} fechar={fechar}>
      <form onSubmit={salvar}>
        <label className="campo">Nome<input value={nome} onChange={(ev) => setNome(ev.target.value)} required /></label>
        <label className="campo">Preço em reais<input inputMode="decimal" value={preco} onChange={(ev) => setPreco(ev.target.value.replace(/[^\d,.]/g, ''))} required /></label>
        <p className="rotulo">Tempo na cadeira</p>
        <div className="grade4">{[30, 60, 90, 120, 150, 180].map((m) => <button type="button" key={m} className="opcao" aria-pressed={duracao === m} onClick={() => setDuracao(m)}>{D.tempo(m)}</button>)}</div>
        <label className="liga solta"><span>Aparece no site</span><input type="checkbox" role="switch" checked={ativo} onChange={(ev) => setAtivo(ev.target.checked)} /></label>
        <button className="principal" disabled={!nome.trim() || !(centavos > 0)}>Salvar</button>
      </form>
    </Folha>
  )
}

/* ---------- casca ---------- */
const ABAS = [['agenda', 'Agenda', 'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5'], ['clientes', 'Clientes', 'M12 12a4 4 0 100-8 4 4 0 000 8zM4.500 20.500c.6-4 3.600-6 7.500-6s6.900 2 7.500 6'], ['caixa', 'Caixa', 'M3 7h18v11H3zM12 15.500a3 3 0 100-6 3 3 0 000 6z'], ['ajustes', 'Ajustes', 'M4 7h10M18 7h2M4 17h2M10 17h10M16 4.500v5M8 14.500v5']]

function Painel() {
  const [aba, setAba] = useState(() => ABAS.map((a) => a[0]).find((a) => a === location.hash.slice(1)) || 'agenda')
  const [, setVersao] = useState(0)
  const [folha, setFolha] = useState(null)
  const [aviso, setAviso] = useState(null)
  const atualiza = () => setVersao((v) => v + 1)
  // outra aba (o site) gravou, ou o relógio andou
  useEffect(() => {
    addEventListener('storage', atualiza)
    const t = setInterval(atualiza, 30000)
    return () => { removeEventListener('storage', atualiza); clearInterval(t) }
  }, [])
  useEffect(() => {
    if (!aviso) return
    const t = setTimeout(() => setAviso(null), 6000)
    return () => clearTimeout(t)
  }, [aviso])

  const e = D.ler()
  const agora = new Date()
  const avisar = (texto, desfazer) => { atualiza(); setAviso({ texto, desfazer }) }
  const fechar = () => { setFolha(null); atualiza() }
  const comum = { e, agora, abrir: setFolha, avisar }

  return (
    <div className="app">
      <div className="faixa">Versão de teste · dados fictícios</div>
      <nav className="abas" aria-label="Painel">
        <a href="../" className="marca" aria-label="JCV Barbearia, ver o site"><i aria-hidden />JCV</a>
        {ABAS.map(([id, nome, d]) => (
          <button key={id} aria-current={aba === id ? 'page' : undefined} onClick={() => { setAba(id); scrollTo(0, 0) }}>
            <svg viewBox="0 0 24 24" aria-hidden><path d={d} /></svg>{nome}
          </button>
        ))}
      </nav>
      <main key={aba}>
        {aba === 'agenda' ? <Agenda {...comum} /> : aba === 'clientes' ? <Clientes {...comum} /> : aba === 'caixa' ? <Caixa {...comum} /> : <Ajustes {...comum} />}
      </main>

      {folha?.tipo === 'horario' && <FolhaHorario h={folha.h} abrir={setFolha} fechar={fechar} avisar={avisar} />}
      {folha?.tipo === 'vaga' && <FolhaVaga e={e} agora={agora} dia={folha.dia} ini={folha.ini} cliente={folha.cliente} fechar={fechar} avisar={avisar} />}
      {folha?.tipo === 'cliente' && <FolhaCliente e={e} id={folha.id} agora={agora} abrir={setFolha} fechar={fechar} avisar={avisar} />}
      {folha?.tipo === 'editar' && <FolhaEditarCliente c={folha.c} fechar={fechar} avisar={avisar} />}
      {folha?.tipo === 'valor' && <FolhaValor e={e} dia={folha.dia} fechar={fechar} avisar={avisar} />}
      {folha?.tipo === 'servico' && <FolhaServico s={folha.s} fechar={fechar} avisar={avisar} />}

      <div aria-live="polite">
        {aviso && (
          <div className="aviso">
            <span>{aviso.texto}</span>
            {aviso.desfazer && <button onClick={() => { aviso.desfazer(); setAviso(null); atualiza() }}>Desfazer</button>}
          </div>
        )}
      </div>
    </div>
  )
}

createRoot(document.getElementById('painel')).render(<StrictMode><Painel /></StrictMode>)
