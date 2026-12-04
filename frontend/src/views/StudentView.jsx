import { useEffect, useState } from "react"
import { request } from "../api.js"
import { SEMESTRE, formatarMoeda, weekdays, weekdayLabel } from "../constants.js"
import Stat from "../components/Stat.jsx"
import CourseCard from "../components/CourseCard.jsx"

export default function StudentView({ page, setPage, session, period, periodError, periodLoading, notify, setError }) {
  const [classes, setClasses] = useState([])
  const [selected, setSelected] = useState([])
  const [alternatives, setAlternatives] = useState([])
  const [enrollmentStatuses, setEnrollmentStatuses] = useState({})
  const [saved, setSaved] = useState(false)
  const [loading, setLoading] = useState(true)
  const open = period?.status === 'ABERTO'
  const currentSemester = period?.semestre || SEMESTRE
  async function refresh() {
    setLoading(true); setError('')
    try {
      const [list, mine] = await Promise.all([
        request(`/disciplinas?semestre=${encodeURIComponent(currentSemester)}&incluirInativas=${!open}`, { token: session.token }),
        request(`/matriculas/minhas?semestre=${encodeURIComponent(currentSemester)}`, { token: session.token }).catch(() => []),
      ])
      setClasses(list)
      setSelected(mine.filter(item => item.tipo === 'PRIMEIRA_OPCAO').sort((a, b) => a.ordem - b.ordem).map(item => item.disciplinaId))
      setAlternatives(mine.filter(item => item.tipo === 'ALTERNATIVA').sort((a, b) => a.ordem - b.ordem).map(item => item.disciplinaId))
      setEnrollmentStatuses(Object.fromEntries(mine.map(item => [item.disciplinaId, item.status])))
      setSaved(mine.length > 0)
    } catch (e) { setError(e.message) } finally { setLoading(false) }
  }
  useEffect(() => { refresh() }, [session.token, currentSemester, open])
  function toggle(id, type) {
    const isPrimary = selected.includes(id)
    const isAlternative = alternatives.includes(id)
    if (type === 'main') {
      if (isPrimary) { setSelected(selected.filter(value => value !== id)); return }
      if (selected.length >= 4) { notify('Você já escolheu quatro primeiras opções. Remova uma para trocar.'); return }
      if (isAlternative) setAlternatives(alternatives.filter(value => value !== id))
      setSelected([...selected, id])
      return
    }
    if (isAlternative) { setAlternatives(alternatives.filter(value => value !== id)); return }
    if (alternatives.length >= 2) { notify('Você já escolheu duas alternativas. Remova uma para trocar.'); return }
    if (isPrimary) setSelected(selected.filter(value => value !== id))
    setAlternatives([...alternatives, id])
  }
  async function save() {
    setError('')
    try {
      await request(`/matriculas/minhas?semestre=${encodeURIComponent(currentSemester)}`, { token: session.token, method: 'PUT', body: JSON.stringify({ primeirasOpcoes: selected, alternativas: alternatives }) })
      setSaved(true); await refresh(); setPage('Minhas opções'); notify('Suas opções foram salvas com sucesso!')
    } catch (e) { setError(e.message) }
  }
  async function cancel() {
    setError('')
    try { await request(`/matriculas/minhas?semestre=${encodeURIComponent(currentSemester)}`, { token: session.token, method: 'DELETE' }); setSelected([]); setAlternatives([]); setEnrollmentStatuses({}); setSaved(false); notify('Suas opções foram canceladas.') }
    catch (e) { setError(e.message) }
  }
  const selectedCourses = classes.filter(course => selected.includes(course.id) || alternatives.includes(course.id))
  const primaryCourses = classes.filter(course => selected.includes(course.id))
  const alternativeCourses = classes.filter(course => alternatives.includes(course.id))
  const confirmedCourses = classes.filter(course => enrollmentStatuses[course.id] === 'CONFIRMADA')
  const totalPrincipais = primaryCourses.reduce((sum, course) => sum + Number(course.valor || 0), 0)
  const totalAlternativas = alternativeCourses.reduce((sum, course) => sum + Number(course.valor || 0), 0)
  const totalConfirmado = confirmedCourses.reduce((sum, course) => sum + Number(course.valor || 0), 0)
  const cancelledCourses = selectedCourses.filter(course => enrollmentStatuses[course.id] === 'DISCIPLINA_CANCELADA')
  const gradeCourses = open ? selectedCourses : confirmedCourses
  const cancelledCount = Object.values(enrollmentStatuses).filter(status => status === 'DISCIPLINA_CANCELADA').length
  function statusLabel(id) {
    return ({ CONFIRMADA: 'Confirmada na grade', DISCIPLINA_CANCELADA: 'Cancelada: menos de 3 inscritos', ALTERNATIVA: 'Não confirmada no fechamento', PENDENTE: 'Aguardando fechamento' })[enrollmentStatuses[id]] || ''
  }
  if (loading) return <div className="loading-state">Carregando dados…</div>
  const welcome = <div className="welcome-row"><div><div className="eyebrow">PORTAL DO ALUNO · {currentSemester}</div><h1>{page}<span className="heading-dot">.</span></h1><p>{page === 'Visão geral' ? 'Resumo das opções e da matrícula.' : page === 'Disciplinas' ? 'Consulte a oferta e selecione suas opções.' : page === 'Minha grade' ? 'Resultado das matrículas após o encerramento do período.' : page === 'Calendário' ? 'Dias e horários das disciplinas confirmadas.' : 'Opções de disciplinas selecionadas.'}</p></div><div className="welcome-badge"><span>✦</span><div><small>MATRÍCULA</small><strong>{saved ? 'Registrada' : 'Pendente'}</strong></div></div></div>
  if (page === 'Disciplinas') return <>
    {welcome}
    <div className="catalog-toolbar"><div><strong>Catálogo {currentSemester}</strong><small>Escolha quatro primeiras opções e até duas alternativas. Clique novamente para remover ou mudar a categoria.</small><small className="semester-price">Previsto nas principais: {formatarMoeda(totalPrincipais)} · reservas: {formatarMoeda(totalAlternativas)}</small></div><div className="choice-count"><b>{selected.length}/4</b> principais <span>·</span> <b>{alternatives.length}/2</b> alternativas</div></div>
    {!open && <div className="selection-notice"><strong>{periodLoading ? 'Carregando período…' : 'Matrículas indisponíveis'}</strong><span>{periodLoading ? 'Aguarde.' : `O período ${currentSemester} está fechado. Consulte a secretaria.`}</span></div>}
    <div className="course-grid catalog-grid">{(open ? classes : selectedCourses).map((course, index) => <CourseCard key={course.id} course={course} index={index} selected={selected.includes(course.id)} alternative={alternatives.includes(course.id)} disabled={!open} onSelect={() => toggle(course.id, 'main')} onAlternative={() => toggle(course.id, 'alt')} />)}{!(open ? classes : selectedCourses).length && <div className="empty-state">{open ? `Nenhuma disciplina cadastrada para ${currentSemester}.` : 'Não há opções de matrícula para exibir neste semestre.'}</div>}</div>
    <div className="bottom-action"><div><strong>{selected.length}/4 primeiras opções <span>·</span> {alternatives.length}/2 alternativas</strong><small>{selected.length === 4 ? `Total previsto: ${formatarMoeda(totalPrincipais)}. Alternativas não entram na soma inicial.` : `Faltam ${Math.max(0, 4 - selected.length)} escolhas principais. Total atual: ${formatarMoeda(totalPrincipais)}.`}</small></div><div className="action-buttons"><button className="button button-quiet" disabled={!saved || !open} onClick={cancel}>Cancelar opções</button><button className="button button-primary" disabled={!open || selected.length !== 4} onClick={save}>{saved ? 'Atualizar escolhas' : 'Salvar escolhas'} <span>↗</span></button></div></div>
  </>
  if (page === 'Minhas opções') return <>
    {welcome}
    <div className="option-summary"><span className="option-summary-icon">◈</span><div><strong>{selected.length} primeiras opções e {alternatives.length} alternativas</strong><small>{(open ? primaryCourses : confirmedCourses).reduce((sum, course) => sum + course.creditos, 0)} créditos {open ? 'principais previstos' : 'confirmados'} · {saved ? 'Opções registradas' : 'Opções ainda não registradas'} · {open ? 'Período de edição aberto' : 'Período encerrado'}</small><small className="semester-price">{open ? `Total previsto: ${formatarMoeda(totalPrincipais)} · alternativas não somadas: ${formatarMoeda(totalAlternativas)}` : `Total confirmado do semestre: ${formatarMoeda(totalConfirmado)}`}</small></div><div className="action-buttons">{saved && open && <button className="button button-quiet" onClick={cancel}>Cancelar opções</button>}<button className="button button-primary" disabled={!open} onClick={() => setPage('Disciplinas')}>Editar opções <span>↗</span></button></div></div>
    {!open && cancelledCount > 0 && <div className="selection-notice"><strong>{cancelledCount} {cancelledCount === 1 ? 'disciplina cancelada' : 'disciplinas canceladas'}</strong><span>Essas disciplinas não atingiram o mínimo de três inscritos e não serão ofertadas neste semestre.</span></div>}
    <div className="choice-columns"><section className="choice-panel"><div className="choice-panel-title"><span>01</span><div><strong>Primeiras opções</strong><small>Quatro disciplinas principais</small></div></div>{primaryCourses.length ? primaryCourses.map((course, index) => <div className="choice-row" key={course.id}><b>{String(index + 1).padStart(2, '0')}</b><span>{course.nome}<small>{course.codigo} · {course.creditos} créditos · {formatarMoeda(course.valor)}{statusLabel(course.id) ? ` · ${statusLabel(course.id)}` : ''}</small></span><i>Principal</i></div>) : <div className="empty-state">Você ainda não selecionou as primeiras opções.</div>}</section><section className="choice-panel alternatives-panel"><div className="choice-panel-title"><span>02</span><div><strong>Alternativas</strong><small>Até duas opções de reserva</small></div></div>{alternativeCourses.length ? alternativeCourses.map((course, index) => <div className="choice-row" key={course.id}><b>{String(index + 1).padStart(2, '0')}</b><span>{course.nome}<small>{course.codigo} · {course.creditos} créditos · {formatarMoeda(course.valor)}{statusLabel(course.id) ? ` · ${statusLabel(course.id)}` : ''}</small></span><i>Reserva</i></div>) : <div className="empty-state">Nenhuma alternativa selecionada.</div>}</section></div>
  </>
  if (page === 'Minha grade') return <>
    {welcome}
    <div className="option-summary"><span className="option-summary-icon">✓</span><div><strong>{confirmedCourses.length} {confirmedCourses.length === 1 ? 'disciplina confirmada' : 'disciplinas confirmadas'}</strong><small>{confirmedCourses.reduce((sum, course) => sum + course.creditos, 0)} créditos na grade · Período encerrado</small><small className="semester-price">Valor confirmado do semestre: {formatarMoeda(totalConfirmado)}</small></div><button className="button button-quiet" onClick={() => setPage('Calendário')}>Abrir calendário</button></div>
    {cancelledCount > 0 && <div className="selection-notice"><strong>{cancelledCount} {cancelledCount === 1 ? 'disciplina cancelada' : 'disciplinas canceladas'}</strong><span>Não atingiram o mínimo de três inscritos e não serão ofertadas neste semestre.</span></div>}
    <section className="section-block"><div className="section-head"><div><div className="eyebrow">RESULTADO DO SEMESTRE</div><h2>Disciplinas confirmadas</h2><p>Apenas disciplinas confirmadas aparecem na sua grade.</p></div></div>{confirmedCourses.length ? <div className="overview-choice-list">{confirmedCourses.map(course => <div className="choice-row" key={course.id}><b>✓</b><span>{course.nome}<small>{course.codigo} · {course.creditos} créditos · {course.diasSemana?.map(weekdayLabel).join(' · ') || 'Dias não definidos'} · {course.horarioInicio?.slice(0, 5) || '—'}–{course.horarioFim?.slice(0, 5) || '—'}</small></span><i>Confirmada</i></div>)}</div> : <div className="empty-state">Nenhuma disciplina foi confirmada para este semestre.</div>}</section>
    {cancelledCourses.length > 0 && <section className="section-block"><div className="section-head"><div><div className="eyebrow">RESULTADO DO SEMESTRE</div><h2>Opções canceladas</h2><p>Essas disciplinas não atingiram o mínimo de três inscritos.</p></div></div><div className="overview-choice-list">{cancelledCourses.map(course => <div className="choice-row" key={course.id}><b>×</b><span>{course.nome}<small>{course.codigo} · {course.creditos} créditos · Não ofertada</small></span><i>Cancelada</i></div>)}</div></section>}
  </>
  if (page === 'Calendário') return <>
    {welcome}
    <div className="calendar-summary"><span>◷</span><div><strong>Calendário de aulas · {currentSemester}</strong><small>{confirmedCourses.length} disciplinas confirmadas no semestre</small></div><button className="button button-quiet" onClick={() => setPage('Minha grade')}>Voltar à grade</button></div>
    {!confirmedCourses.length ? <div className="empty-state">O calendário será preenchido quando houver disciplinas confirmadas.</div> : <div className="week-calendar">{weekdays.map(day => { const coursesOnDay = confirmedCourses.filter(course => course.diasSemana?.includes(day.id)).sort((a, b) => (a.horarioInicio || '').localeCompare(b.horarioInicio || '')); return <section className="calendar-day" key={day.id}><header><strong>{day.label}</strong><small>{coursesOnDay.length} {coursesOnDay.length === 1 ? 'aula' : 'aulas'}</small></header>{coursesOnDay.length ? coursesOnDay.map(course => <article className="calendar-class" key={course.id}><time>{course.horarioInicio?.slice(0, 5) || '—'}<small>{course.horarioFim?.slice(0, 5) || ''}</small></time><div><strong>{course.nome}</strong><small>{course.codigo} · {course.creditos} créditos</small></div></article>) : <p className="calendar-empty">Sem aulas</p>}</section>})}</div>}
  </>
  return <>
    {welcome}
    <div className="student-banner concise-banner"><div className="banner-content"><span className="banner-kicker">MATRÍCULA · {currentSemester}</span><h2>Disciplinas disponíveis</h2><button className="button button-light" onClick={() => setPage('Disciplinas')}>Ver disciplinas →</button></div></div>
    <div className="stats-grid"><Stat icon="▦" label="PRIMEIRAS OPÇÕES" value={`${selected.length} / 4`} foot="disciplinas principais" accent="mint" /><Stat icon="◷" label="ALTERNATIVAS" value={`${alternatives.length} / 2`} foot="opções de reserva" accent="lavender" /><Stat icon="▤" label="VALOR DO SEMESTRE" value={formatarMoeda(open ? totalPrincipais : totalConfirmado)} foot={open ? 'estimativa das principais' : 'disciplinas confirmadas'} accent="peach" /><Stat icon="◉" label="PERÍODO" value={open ? 'Aberto' : 'Fechado'} foot={open && period?.fim ? `até ${new Date(period.fim).toLocaleDateString('pt-BR')}` : 'consulte a secretaria'} accent="yellow" /></div>
    <section className="section-block"><div className="section-head"><div><div className="eyebrow">RESUMO DO SEMESTRE</div><h2>Minha grade</h2><p>{open ? (saved ? 'Suas opções já foram registradas.' : 'Comece escolhendo suas disciplinas.') : `${confirmedCourses.length} disciplinas confirmadas para este semestre.`}</p></div><button className="button button-quiet" onClick={() => setPage(open ? 'Minhas opções' : 'Minha grade')}>{open ? 'Ver minhas opções →' : 'Ver minha grade →'}</button></div>{gradeCourses.length ? <div className="overview-choice-list">{gradeCourses.slice(0, 4).map(course => <div className="choice-row" key={course.id}><b>{open ? (selected.includes(course.id) ? '★' : '☆') : '✓'}</b><span>{course.nome}<small>{course.codigo} · {course.creditos} créditos{open ? '' : ' · Confirmada na grade'}</small></span><i>{open ? (selected.includes(course.id) ? 'Principal' : 'Alternativa') : 'Confirmada'}</i></div>)}</div> : <div className="empty-state">{open ? 'Sua grade está vazia. Explore o catálogo para começar.' : cancelledCount ? `Nenhuma disciplina foi confirmada. ${cancelledCount} ${cancelledCount === 1 ? 'opção foi cancelada' : 'opções foram canceladas'} por não atingir o mínimo de três inscritos; consulte Minha grade para ver o resultado.` : 'Nenhuma disciplina foi confirmada para este semestre.'}</div>}</section>
    <div className="overview-actions">{open ? <><button onClick={() => setPage('Disciplinas')}><span>▦</span><strong>Explorar disciplinas</strong><small>Veja a oferta completa do semestre</small><b>→</b></button><button onClick={() => setPage('Minhas opções')}><span>◈</span><strong>Revisar minhas opções</strong><small>Acompanhe suas escolhas principais e reservas</small><b>→</b></button></> : <><button onClick={() => setPage('Minha grade')}><span>✓</span><strong>Conferir minha grade</strong><small>Veja disciplinas confirmadas e canceladas</small><b>→</b></button><button onClick={() => setPage('Calendário')}><span>◷</span><strong>Calendário de aulas</strong><small>Confira os dias e horários das turmas</small><b>→</b></button></>}</div>
  </>
}
