import { useEffect, useState } from 'react'
import { request } from './api.js'

const SEMESTRE = '2026.2'
const weekdays = [
  { id: 'SEGUNDA', label: 'Segunda' }, { id: 'TERCA', label: 'Terça' },
  { id: 'QUARTA', label: 'Quarta' }, { id: 'QUINTA', label: 'Quinta' },
  { id: 'SEXTA', label: 'Sexta' }, { id: 'SABADO', label: 'Sábado' },
]
const weekdayLabel = id => weekdays.find(day => day.id === id)?.label || id
const demo = [
  { email: 'mike@monstros.edu', senha: 'mike2026', papel: 'Aluno' },
  { email: 'boo@monstros.edu', senha: 'boo2026', papel: 'Boo' },
  { email: 'celia@monstros.edu', senha: 'celia2026', papel: 'Celia' },
  { email: 'randall@monstros.edu', senha: 'randall2026', papel: 'Randall' },
  { email: 'george@monstros.edu', senha: 'george2026', papel: 'George' },
  { email: 'fungus@monstros.edu', senha: 'fungus2026', papel: 'Fungus' },
  { email: 'sulley@monstros.edu', senha: 'sulley2026', papel: 'Professor' },
  { email: 'secretaria@monstros.edu', senha: 'roz2026', papel: 'Secretaria' },
]

function Brand({ compact = false }) {
  return <div className={`brand ${compact ? 'brand-compact' : ''}`}>
    <div className="brand-mark">
      <svg viewBox="0 0 160 110" role="img" aria-label="Monograma da Universidade Monstros">
        <path d="M13 12H64L80 38 96 12H148V36H139L150 93H116L111 72 96 94H64L49 72 44 93H10L21 36H13Z" fill="#1489c0" stroke="#0877ad" strokeWidth="9" strokeLinejoin="miter" />
        <path d="M13 12H64L80 38 96 12H148V36H139L150 93H116L111 72 96 94H64L49 72 44 93H10L21 36H13Z" fill="none" stroke="#fff" strokeWidth="3.5" strokeLinejoin="miter" />
        <path d="M45 55C57 39 69 34 80 34S103 39 115 55C103 71 91 76 80 76S57 71 45 55Z" fill="#fff" />
        <circle cx="80" cy="55" r="12.5" fill="#111820" />
      </svg>
    </div>
    {!compact && <div><strong>UNIVERSIDADE</strong><small>MONSTROS</small></div>}
  </div>
}

function InstitutionalHeader({ session, nav = [], page, setPage, logout, openInfo }) {
  const publicLinks = ['Sobre a MU', 'Admissão', 'Acadêmicos', 'Vida no campus', 'Loja MU']
  const links = session ? [...nav, 'Vida no campus', 'Loja MU'] : publicLinks
  return <>
    <header className="institution-masthead"><div className="site-width masthead-inner"><button type="button" className="brand-home" aria-label="Voltar ao início" onClick={() => session ? setPage('Visão geral') : document.getElementById('portal-access')?.scrollIntoView({ behavior: 'smooth' })}><Brand /></button><div className="masthead-seal"><span>◉</span><div><strong>UNIVERSIDADE MONSTROS</strong><small>EXCELÊNCIA EM SUSTOS DESDE 1961</small></div></div>{session && <div className="account-stamp"><b>{session.nome}</b><small>{roleLabel(session.papel)}</small><button onClick={logout}>Sair ↗</button></div>}</div></header>
    <nav className="legacy-nav"><div className="site-width legacy-links">{links.map(item => session && nav.includes(item)
      ? <button key={item} className={page === item ? 'selected' : ''} onClick={() => setPage(item)}>{item}</button>
      : <button key={item} onClick={() => openInfo(item)}>{item}</button>)}</div></nav>
  </>
}

function CampusRails({ openInfo }) {
  const events = [
    { tag: 'HOJE · 19H', title: 'Cinema', text: 'Auditório MU' },
    { tag: 'AMANHÃ · 9H', title: 'Feira de estágios', text: 'Campus central' },
    { tag: 'SEXTA · 16H', title: 'Rali das fraternidades', text: 'Gramado central' },
  ]
  return <>
    <aside className="events-rail"><div className="events-heading"><span>AGENDA</span><small>{events.length} eventos</small></div>{events.map(event => <button className="event-card event-card-button" key={event.title} onClick={() => openInfo(event.title, `${event.tag} · ${event.text}`)}><small>{event.tag}</small><strong>{event.title}</strong><p>{event.text}</p></button>)}</aside>
  </>
}

function InfoDialog({ info, onClose }) {
  if (!info) return null
  return <div className="modal-backdrop" onClick={onClose}><section className="manage-modal info-dialog" role="dialog" aria-modal="true" aria-labelledby="info-title" onClick={event => event.stopPropagation()}>
    <button type="button" className="modal-close" aria-label="Fechar" onClick={onClose}>×</button>
    <div className="eyebrow">UNIVERSIDADE MONSTROS · CAMPUS CENTRAL</div><h2 id="info-title">{info.title}</h2><p>{info.description}</p>
    <button type="button" className="button button-primary" onClick={onClose}>Entendi</button>
  </section></div>
}

function Login({ onLogin, openInfo }) {
  const [email, setEmail] = useState('mike@monstros.edu')
  const [senha, setSenha] = useState('mike2026')
  const [erro, setErro] = useState('')
  const [carregando, setCarregando] = useState(false)
  async function entrar(event) {
    event.preventDefault(); setErro(''); setCarregando(true)
    try { onLogin(await request('/auth/login', { method: 'POST', body: JSON.stringify({ email, senha }) })) }
    catch (error) { setErro(error.message) }
    finally { setCarregando(false) }
  }
  return <main className="login-shell">
    <InstitutionalHeader openInfo={openInfo} />
    <div className="login-decoration deco-one" /><div className="login-decoration deco-two" />
    <section className="login-card" id="portal-access">
      <div className="eyebrow"><span className="status-dot" /> PORTAL ACADÊMICO · 2026.2</div>
      <h1>Acesse o<br /><em>portal acadêmico</em></h1>
      <p className="login-intro">Entre com seu e-mail e senha institucionais.</p>
      <form onSubmit={entrar} className="login-form">
        <label>E-mail institucional<input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="voce@monstros.edu" required /></label>
        <label>Senha<input type="password" value={senha} onChange={e => setSenha(e.target.value)} placeholder="Sua senha" required /></label>
        {erro && <div className="alert alert-error">{erro}</div>}
        <button className="button button-primary button-wide" disabled={carregando}>{carregando ? 'Entrando…' : 'Entrar'} <span>↗</span></button>
      </form>
      <div className="demo-box">
        <div className="demo-heading"><span>◈</span><strong>Acesso de demonstração</strong></div>
        <div className="demo-pills">{demo.map(item => <button key={item.papel} onClick={() => { setEmail(item.email); setSenha(item.senha) }}>{item.papel}</button>)}</div>
        <small>Selecione um perfil para preencher os dados.</small>
      </div>
    </section>
    <aside className="login-aside">
      <img className="login-campus-image" src="/campus-hd.jpg" alt="Vista aérea do campus da Universidade Monstros" />
    </aside>
  </main>
}

function tokenExpiration(token) {
  const segment = token?.split('.')[1]
  if (!segment) return Number.NaN
  let encoded = segment.replace(/-/g, '+').replace(/_/g, '/')
  encoded += '='.repeat((4 - encoded.length % 4) % 4)
  const bytes = Uint8Array.from(atob(encoded), character => character.charCodeAt(0))
  const claims = JSON.parse(new TextDecoder().decode(bytes))
  return Number(claims.exp) * 1000
}

function restoreSession() {
  try {
    const saved = JSON.parse(localStorage.getItem('um-session'))
    if (!saved?.token || !saved?.papel || tokenExpiration(saved.token) <= Date.now()) throw new Error('Sessão inválida ou expirada')
    return saved
  } catch {
    localStorage.removeItem('um-session')
    return null
  }
}

function App() {
  const [session, setSession] = useState(restoreSession)
  const [page, setPage] = useState('Visão geral')
  const [toast, setToast] = useState('')
  const [info, setInfo] = useState(null)
  function openInfo(title, description) {
    const content = description || ({
      'Sobre a MU': 'Universidade Monstros · fundada em 1961.',
      'Admissão': 'Consulte a secretaria sobre ingresso e matrícula.',
      'Acadêmicos': 'Disciplinas, matrículas, turmas e períodos.',
      'Vida no campus': 'Agenda de atividades do campus.',
      'Loja MU': 'Loja da Universidade Monstros.',
      'História da MU': 'Universidade Monstros · fundada em 1961.',
      'INGRESSO': 'Consulte a secretaria sobre ingresso.',
      'ALUNOS': 'Consulte disciplinas e matrículas no portal.',
      'DOCENTES': 'Acesse turmas e serviços acadêmicos.',
      'EX-ALUNOS': 'Informações para ex-alunos.',
    })[title] || 'Consulte a secretaria acadêmica para mais informações sobre esta atividade.'
    setInfo({ title, description: content })
  }
  function login(data) { localStorage.setItem('um-session', JSON.stringify(data)); setPage('Visão geral'); setSession(data) }
  function logout() { localStorage.removeItem('um-session'); setPage('Visão geral'); setSession(null) }
  useEffect(() => {
    if (!session?.token) return
    const expiration = tokenExpiration(session.token)
    if (!Number.isFinite(expiration) || expiration <= Date.now()) { logout(); return }
    const timeout = window.setTimeout(logout, expiration - Date.now())
    return () => window.clearTimeout(timeout)
  }, [session?.token])
  function notify(message) { setToast(message); window.setTimeout(() => setToast(''), 3600) }
  if (!session) return <><Login onLogin={login} openInfo={openInfo} /><InfoDialog info={info} onClose={() => setInfo(null)} /></>
  return <><Workspace session={session} page={page} setPage={setPage} logout={logout} notify={notify} toast={toast} openInfo={openInfo} /><InfoDialog info={info} onClose={() => setInfo(null)} /></>
}

function Workspace({ session, page, setPage, logout, notify, toast, openInfo }) {
  const [period, setPeriod] = useState(null)
  const [periodError, setPeriodError] = useState('')
  const [periodLoading, setPeriodLoading] = useState(true)
  const [error, setError] = useState('')
  const role = session.papel
  useEffect(() => {
    setPeriodLoading(true)
    request('/periodos/atual', { token: session.token })
      .then(value => { setPeriod(value); setPeriodError('') })
      .catch(error => { setPeriod(null); setPeriodError(error.message) })
      .finally(() => setPeriodLoading(false))
  }, [session.token])
  const matriculasAbertas = period?.status === 'ABERTO'
  const nav = role === 'ALUNO'
    ? matriculasAbertas ? ['Visão geral', 'Disciplinas', 'Minhas opções'] : ['Visão geral', 'Minha grade', 'Calendário']
    : role === 'PROFESSOR' ? ['Visão geral', 'Minhas turmas'] : ['Visão geral', 'Cursos e disciplinas', 'Pessoas', 'Períodos']
  useEffect(() => {
    if (role === 'ALUNO' && !periodLoading && !matriculasAbertas && ['Disciplinas', 'Minhas opções'].includes(page)) setPage('Minha grade')
    if (role === 'ALUNO' && matriculasAbertas && ['Minha grade', 'Calendário'].includes(page)) setPage('Disciplinas')
  }, [role, periodLoading, matriculasAbertas, page, setPage])
  return <div className="app-shell">
    <InstitutionalHeader session={session} nav={nav} page={page} setPage={item => { setPage(item); setError('') }} logout={logout} openInfo={openInfo} />
    <main className="classic-page site-width">
      <div className="classic-breadcrumb"><span>INÍCIO</span> / PORTAL ACADÊMICO / {page.toUpperCase()} <b>SEMESTRE {period?.semestre || SEMESTRE}</b></div>
      <div className="portal-columns">
        <CampusRails openInfo={openInfo} />
        <section className="content-wrap portal-center">
          {error && <div className="alert alert-error">{error}</div>}
          {role === 'ALUNO' && <StudentView page={page} setPage={setPage} session={session} period={period} periodError={periodError} periodLoading={periodLoading} notify={notify} setError={setError} />}
          {role === 'PROFESSOR' && <ProfessorView page={page} setPage={setPage} session={session} notify={notify} setError={setError} />}
          {role === 'SECRETARIA' && <SecretaryView page={page} setPage={setPage} session={session} notify={notify} setError={setError} />}
        </section>
      </div>
    </main>
    <footer className="classic-footer"><span>© 2026 UNIVERSIDADE MONSTROS · CAMPUS CENTRAL</span><span>PORTAL ACADÊMICO <b>◉</b></span></footer>
    {toast && <div className="toast"><span>✦</span>{toast}</div>}
  </div>
}

function roleLabel(role) { return ({ ALUNO: 'Estudante · Eng. de Sustos', PROFESSOR: 'Corpo docente', SECRETARIA: 'Secretaria acadêmica' })[role] }

function StudentView({ page, setPage, session, period, periodError, periodLoading, notify, setError }) {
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
    <div className="catalog-toolbar"><div><strong>Catálogo {currentSemester}</strong><small>Escolha quatro primeiras opções e até duas alternativas. Clique novamente para remover ou mudar a categoria.</small></div><div className="choice-count"><b>{selected.length}/4</b> principais <span>·</span> <b>{alternatives.length}/2</b> alternativas</div></div>
    {!open && <div className="selection-notice"><strong>{periodLoading ? 'Carregando período…' : 'Matrículas indisponíveis'}</strong><span>{periodLoading ? 'Aguarde.' : `O período ${currentSemester} está fechado. Consulte a secretaria.`}</span></div>}
    <div className="course-grid catalog-grid">{(open ? classes : selectedCourses).map((course, index) => <CourseCard key={course.id} course={course} index={index} selected={selected.includes(course.id)} alternative={alternatives.includes(course.id)} disabled={!open} onSelect={() => toggle(course.id, 'main')} onAlternative={() => toggle(course.id, 'alt')} />)}{!(open ? classes : selectedCourses).length && <div className="empty-state">{open ? `Nenhuma disciplina cadastrada para ${currentSemester}.` : 'Não há opções de matrícula para exibir neste semestre.'}</div>}</div>
    <div className="bottom-action"><div><strong>{selected.length}/4 primeiras opções <span>·</span> {alternatives.length}/2 alternativas</strong><small>{selected.length === 4 ? 'Pronto para salvar suas escolhas.' : `Faltam ${Math.max(0, 4 - selected.length)} escolhas principais.`}</small></div><div className="action-buttons"><button className="button button-quiet" disabled={!saved || !open} onClick={cancel}>Cancelar opções</button><button className="button button-primary" disabled={!open || selected.length !== 4} onClick={save}>{saved ? 'Atualizar escolhas' : 'Salvar escolhas'} <span>↗</span></button></div></div>
  </>
  if (page === 'Minhas opções') return <>
    {welcome}
    <div className="option-summary"><span className="option-summary-icon">◈</span><div><strong>{selected.length} primeiras opções e {alternatives.length} alternativas</strong><small>{(open ? primaryCourses : confirmedCourses).reduce((sum, course) => sum + course.creditos, 0)} créditos {open ? 'principais previstos' : 'confirmados'} · {saved ? 'Opções registradas' : 'Opções ainda não registradas'} · {open ? 'Período de edição aberto' : 'Período encerrado'}</small></div><div className="action-buttons">{saved && open && <button className="button button-quiet" onClick={cancel}>Cancelar opções</button>}<button className="button button-primary" disabled={!open} onClick={() => setPage('Disciplinas')}>Editar opções <span>↗</span></button></div></div>
    {!open && cancelledCount > 0 && <div className="selection-notice"><strong>{cancelledCount} {cancelledCount === 1 ? 'disciplina cancelada' : 'disciplinas canceladas'}</strong><span>Essas disciplinas não atingiram o mínimo de três inscritos e não serão ofertadas neste semestre.</span></div>}
    <div className="choice-columns"><section className="choice-panel"><div className="choice-panel-title"><span>01</span><div><strong>Primeiras opções</strong><small>Quatro disciplinas principais</small></div></div>{primaryCourses.length ? primaryCourses.map((course, index) => <div className="choice-row" key={course.id}><b>{String(index + 1).padStart(2, '0')}</b><span>{course.nome}<small>{course.codigo} · {course.creditos} créditos{statusLabel(course.id) ? ` · ${statusLabel(course.id)}` : ''}</small></span><i>Principal</i></div>) : <div className="empty-state">Você ainda não selecionou as primeiras opções.</div>}</section><section className="choice-panel alternatives-panel"><div className="choice-panel-title"><span>02</span><div><strong>Alternativas</strong><small>Até duas opções de reserva</small></div></div>{alternativeCourses.length ? alternativeCourses.map((course, index) => <div className="choice-row" key={course.id}><b>{String(index + 1).padStart(2, '0')}</b><span>{course.nome}<small>{course.codigo} · {course.creditos} créditos{statusLabel(course.id) ? ` · ${statusLabel(course.id)}` : ''}</small></span><i>Reserva</i></div>) : <div className="empty-state">Nenhuma alternativa selecionada.</div>}</section></div>
  </>
  if (page === 'Minha grade') return <>
    {welcome}
    <div className="option-summary"><span className="option-summary-icon">✓</span><div><strong>{confirmedCourses.length} {confirmedCourses.length === 1 ? 'disciplina confirmada' : 'disciplinas confirmadas'}</strong><small>{confirmedCourses.reduce((sum, course) => sum + course.creditos, 0)} créditos na grade · Período encerrado</small></div><button className="button button-quiet" onClick={() => setPage('Calendário')}>Abrir calendário</button></div>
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
    <div className="stats-grid"><Stat icon="▦" label="PRIMEIRAS OPÇÕES" value={`${selected.length} / 4`} foot="disciplinas principais" accent="mint" /><Stat icon="◷" label="ALTERNATIVAS" value={`${alternatives.length} / 2`} foot="opções de reserva" accent="lavender" /><Stat icon="▤" label="CRÉDITOS PREVISTOS" value={primaryCourses.reduce((sum, course) => sum + course.creditos, 0)} foot="créditos principais" accent="peach" /><Stat icon="◉" label="PERÍODO" value={open ? 'Aberto' : 'Fechado'} foot={open && period?.fim ? `até ${new Date(period.fim).toLocaleDateString('pt-BR')}` : 'consulte a secretaria'} accent="yellow" /></div>
    <section className="section-block"><div className="section-head"><div><div className="eyebrow">RESUMO DO SEMESTRE</div><h2>Minha grade</h2><p>{open ? (saved ? 'Suas opções já foram registradas.' : 'Comece escolhendo suas disciplinas.') : `${confirmedCourses.length} disciplinas confirmadas para este semestre.`}</p></div><button className="button button-quiet" onClick={() => setPage(open ? 'Minhas opções' : 'Minha grade')}>{open ? 'Ver minhas opções →' : 'Ver minha grade →'}</button></div>{gradeCourses.length ? <div className="overview-choice-list">{gradeCourses.slice(0, 4).map(course => <div className="choice-row" key={course.id}><b>{open ? (selected.includes(course.id) ? '★' : '☆') : '✓'}</b><span>{course.nome}<small>{course.codigo} · {course.creditos} créditos{open ? '' : ' · Confirmada na grade'}</small></span><i>{open ? (selected.includes(course.id) ? 'Principal' : 'Alternativa') : 'Confirmada'}</i></div>)}</div> : <div className="empty-state">{open ? 'Sua grade está vazia. Explore o catálogo para começar.' : cancelledCount ? `Nenhuma disciplina foi confirmada. ${cancelledCount} ${cancelledCount === 1 ? 'opção foi cancelada' : 'opções foram canceladas'} por não atingir o mínimo de três inscritos; consulte Minha grade para ver o resultado.` : 'Nenhuma disciplina foi confirmada para este semestre.'}</div>}</section>
    <div className="overview-actions">{open ? <><button onClick={() => setPage('Disciplinas')}><span>▦</span><strong>Explorar disciplinas</strong><small>Veja a oferta completa do semestre</small><b>→</b></button><button onClick={() => setPage('Minhas opções')}><span>◈</span><strong>Revisar minhas opções</strong><small>Acompanhe suas escolhas principais e reservas</small><b>→</b></button></> : <><button onClick={() => setPage('Minha grade')}><span>✓</span><strong>Conferir minha grade</strong><small>Veja disciplinas confirmadas e canceladas</small><b>→</b></button><button onClick={() => setPage('Calendário')}><span>◷</span><strong>Calendário de aulas</strong><small>Confira os dias e horários das turmas</small><b>→</b></button></>}</div>
  </>
}

function Stat({ icon, label, value, foot, accent }) { return <div className="stat-card"><span className={`stat-icon ${accent}`}>{icon}</span><div className="stat-label">{label}</div><div className="stat-value">{value}</div><div className="stat-foot">{foot}</div></div> }

function CourseCard({ course, index, selected, alternative, disabled, onSelect, onAlternative }) {
  const colors = ['mint', 'peach', 'lavender', 'yellow']
  const art = ['◉', '⌘', '✦', '◈', '✺', '✧'][index % 6]
  return <article className={`course-card ${selected ? 'course-selected' : ''}`}>
    <div className={`course-art ${colors[index % colors.length]}`}><span className="course-art-shape">{art}</span><span className="course-code">{course.codigo}</span></div>
      <div className="course-body"><div className="course-meta"><span>{course.creditos} CRÉDITOS</span><span className="seat-count"><i /> {Math.max(0, course.capacidade - course.inscritos)} vagas</span></div><h3>{course.nome}</h3>{course.descricao && <p>{course.descricao}</p>}<div className="course-schedule">◷ {course.diasSemana?.length ? course.diasSemana.map(weekdayLabel).join(' · ') : 'Dias não definidos'} · {course.horarioInicio?.slice(0, 5) || '—'}–{course.horarioFim?.slice(0, 5) || '—'}</div>
      <div className="course-actions"><button className={`select-course ${selected ? 'chosen' : ''}`} disabled={disabled} onClick={onSelect}>{selected ? '✓ Primeira opção' : alternative ? '↥ Primeira opção' : '＋ Escolher disciplina'}</button><button className={`alt-course ${alternative ? 'chosen-alt' : ''}`} disabled={disabled} onClick={onAlternative}>{alternative ? '✓ Alternativa' : selected ? '↥ Alternativa' : '＋ Alternativa'}</button></div>
    </div>
  </article>
}

function ProfessorView({ page, setPage, session, notify, setError }) {
  const [classes, setClasses] = useState([])
  const [current, setCurrent] = useState(null)
  const [students, setStudents] = useState([])
  async function load() { try { setClasses(await request('/professor/disciplinas', { token: session.token })) } catch (e) { setError(e.message) } }
  useEffect(() => { load() }, [session.token])
  async function roster(course) { setCurrent(course); setError(''); try { setStudents(await request(`/professor/disciplinas/${course.id}/alunos`, { token: session.token })) } catch (e) { setError(e.message) } }
  const welcome = <div className="welcome-row"><div><div className="eyebrow">PORTAL DO PROFESSOR · {SEMESTRE}</div><h1>{page === 'Visão geral' ? 'Visão geral' : 'Minhas turmas'}<span className="heading-dot">.</span></h1><p>{page === 'Visão geral' ? 'A Secretaria atribui suas turmas; aqui você acompanha listas de alunos confirmados.' : 'Selecione uma disciplina para ver os alunos matriculados.'}</p></div><div className="welcome-badge"><span>◉</span><div><small>TURMAS</small><strong>{classes.length} disciplinas</strong></div></div></div>
  if (page === 'Visão geral') return <>{welcome}
    <div className="student-banner faculty-banner concise-banner"><div className="banner-content"><span className="banner-kicker">PORTAL DO PROFESSOR</span><h2>{classes.length} disciplinas vinculadas</h2><button className="button button-light" onClick={() => setPage('Minhas turmas')}>Ver turmas →</button></div></div>
    <div className="stats-grid"><Stat icon="▦" label="DISCIPLINAS" value={classes.length} foot="vinculadas ao seu perfil" accent="mint" /><Stat icon="◈" label="SEMESTRE LETIVO" value={SEMESTRE} foot="período acadêmico atual" accent="lavender" /></div>
    <section className="section-block"><div className="section-head"><div><div className="eyebrow">ACESSO RÁPIDO</div><h2>Suas disciplinas</h2><p>Entre em uma turma para ver os alunos confirmados.</p></div></div><div className="overview-actions"><button onClick={() => setPage('Minhas turmas')}><span>◉</span><strong>{classes.length ? classes[0].nome : 'Nenhuma turma vinculada'}</strong><small>{classes.length ? 'Ver disciplinas e listas de alunos' : 'A secretaria pode vincular disciplinas ao seu perfil'}</small><b>→</b></button></div></section>
  </>
  return <>{welcome}<section className="section-block"><div className="section-head"><div><div className="eyebrow">ENSINO · {SEMESTRE}</div><h2>{current ? `Alunos · ${current.nome}` : 'Disciplinas que ministro'}</h2><p>{current ? `${students.length} estudantes nesta turma` : 'Selecione uma disciplina para abrir a lista da turma.'}</p></div>{current && <button className="button button-quiet" onClick={() => setCurrent(null)}>← Voltar às turmas</button>}</div>
      {current ? <div className="table-card"><div className="table-row table-header"><span>ALUNO</span><span>MATRÍCULA</span><span>STATUS</span></div>{students.length ? students.map(s => <div className="table-row" key={s.id}><span className="person-cell"><span className="avatar avatar-small">{s.nome.split(' ').map(p => p[0]).slice(0, 2).join('')}</span>{s.nome}</span><span>{s.matricula || '—'}</span><span className="tag-confirmed">Matriculado</span></div>) : <div className="empty-state">A lista da turma será disponibilizada após o fechamento das matrículas.</div>}</div> : <div className="course-grid">{classes.map((course, i) => <button className="faculty-course" key={course.id} onClick={() => roster(course)}><span className={`faculty-icon ${['mint', 'peach', 'lavender'][i % 3]}`}>✦</span><span><small>{course.codigo} · {course.creditos} CRÉDITOS</small><strong>{course.nome}</strong><em>{course.diasSemana?.length ? course.diasSemana.map(weekdayLabel).join(' · ') : 'Dias não definidos'} · {course.horarioInicio?.slice(0, 5) || '—'}–{course.horarioFim?.slice(0, 5) || '—'}</em><em>Ver lista de alunos ↗</em></span><b>→</b></button>)}{!classes.length && <div className="empty-state">Nenhuma disciplina vinculada ao seu usuário.</div>}</div>}
    </section></>
}

function SecretaryView({ page, setPage, session, notify, setError }) {
  const [people, setPeople] = useState([])
  const [classes, setClasses] = useState([])
  const [courses, setCourses] = useState([])
  const [period, setPeriod] = useState(null)
  const [formOpen, setFormOpen] = useState(false)
  const [teacherByClass, setTeacherByClass] = useState({})
  const nextCode = `MON${String(Math.max(100, ...classes.map(item => Number(item.codigo?.match(/^MON(\d+)$/)?.[1] || 0))) + 1).padStart(3, '0')}`
  async function load() {
    try {
      const [p, d, c, active] = await Promise.all([
        request('/secretaria/usuarios', { token: session.token }), request('/secretaria/disciplinas', { token: session.token }),
        request('/secretaria/cursos', { token: session.token }), request('/periodos/atual', { token: session.token }).catch(() => null),
      ]); setPeople(p); setClasses(d); setCourses(c); setPeriod(active)
    } catch (e) { setError(e.message) }
  }
  useEffect(() => { load() }, [session.token])
  async function closePeriod() {
    if (!period) return
    setError('')
    try { const result = await request(`/secretaria/periodos/${period.semestre}/encerrar`, { token: session.token, method: 'POST' }); notify(`Semestre encerrado. ${result.inscricoesConfirmadas} matrículas confirmadas; ${result.disciplinasCanceladas} disciplinas canceladas.`); load() }
    catch (e) { setError(e.message) }
  }
  async function assignTeacher(discipline) {
    const professorId = teacherByClass[discipline.id] || discipline.professorId
    if (!professorId) { setError('Selecione um professor para esta turma.'); return }
    setError('')
    try {
      await request(`/secretaria/disciplinas/${discipline.id}/professor`, {
        token: session.token, method: 'PUT', body: JSON.stringify({ professorId }),
      })
      notify(`Professor alocado à turma ${discipline.codigo}.`)
      await load()
    } catch (e) { setError(e.message) }
  }
  async function saveRecord(event) {
    event.preventDefault(); setError('')
    const form = new FormData(event.currentTarget)
    let endpoint = ''; let payload = {}
    if (page === 'Pessoas') {
      endpoint = '/secretaria/usuarios'
      payload = { nome: form.get('nome'), email: form.get('email'), senha: form.get('senha'), papel: form.get('papel'), identificadorAcademico: form.get('identificadorAcademico'), cursoId: form.get('cursoId') || null }
    } else if (page === 'Cursos e disciplinas') {
      if (form.get('registro') === 'disciplina') {
        if (!form.getAll('diasSemana').length) { setError('Selecione pelo menos um dia de aula.'); return }
        if (form.get('horarioFim') <= form.get('horarioInicio')) { setError('O horário final deve ser posterior ao inicial.'); return }
        endpoint = '/secretaria/disciplinas'
        payload = { semestre: form.get('semestre'), nome: form.get('nome'), descricao: form.get('descricao'), creditos: Number(form.get('creditos')), diasSemana: form.getAll('diasSemana'), horarioInicio: form.get('horarioInicio'), horarioFim: form.get('horarioFim'), professorId: form.get('professorId'), cursoId: form.get('cursoId') }
      } else {
        endpoint = '/secretaria/cursos'
        payload = { nome: form.get('nomeCurso'), creditos: Number(form.get('creditosCurso')), disciplinasIds: [] }
      }
    } else {
      endpoint = '/secretaria/periodos'
      payload = { semestre: form.get('semestre'), inicio: new Date(form.get('inicio')).toISOString(), fim: new Date(form.get('fim')).toISOString() }
    }
    try {
      await request(endpoint, { token: session.token, method: 'POST', body: JSON.stringify(payload) })
      setFormOpen(false); notify('Cadastro realizado com sucesso.'); load()
    } catch (e) { setError(e.message) }
  }
  return <><div className="welcome-row"><div><div className="eyebrow">SECRETARIA ACADÊMICA</div><h1>{page}<span className="heading-dot">.</span></h1><p>{page === 'Visão geral' ? 'Resumo acadêmico e cadastros.' : page === 'Pessoas' ? 'Cadastro de alunos e docentes.' : page === 'Períodos' ? 'Abertura e fechamento de matrículas.' : 'Cursos e disciplinas cadastrados.'}</p></div><div className="welcome-badge"><span>✦</span><div><small>SEMESTRE</small><strong>{period?.semestre || SEMESTRE}</strong></div></div></div>
    {page === 'Visão geral' && <><div className="secretary-banner"><div><span className="banner-kicker">SECRETARIA</span><h2>Gestão acadêmica</h2></div><div className="office-seal">UM<br /><span>✦</span></div></div>
    <div className="stats-grid"><Stat icon="♙" label="PESSOAS" value={people.length} foot="alunos e equipe" accent="mint" /><Stat icon="▦" label="DISCIPLINAS" value={classes.length} foot="em todos os semestres" accent="lavender" /><Stat icon="▤" label="CURSOS" value={courses.length} foot="currículos cadastrados" accent="peach" /><Stat icon="◷" label="PERÍODO" value={period ? 'Aberto' : 'Fechado'} foot={period?.semestre || 'nenhum ativo'} accent="yellow" /></div></>}
    {page === 'Visão geral' && <section className="admin-shortcuts" aria-label="Ações da Secretaria">
      <button onClick={() => setPage('Cursos e disciplinas')}><span>▦</span><div><strong>Organizar cursos e turmas</strong><small>Montar a oferta e atribuir professores</small></div><b>→</b></button>
      <button onClick={() => setPage('Pessoas')}><span>♙</span><div><strong>Gerenciar pessoas</strong><small>Cadastrar alunos e docentes</small></div><b>→</b></button>
      <button onClick={() => setPage('Períodos')}><span>◷</span><div><strong>Controlar matrículas</strong><small>Abrir, acompanhar e encerrar períodos</small></div><b>→</b></button>
    </section>}
    {page === 'Visão geral' || page === 'Períodos' ? <section className="section-block"><div className="section-head"><div><div className="eyebrow">OPERAÇÃO SEMESTRAL</div><h2>{page === 'Períodos' ? 'Gerenciar períodos' : 'Período de matrícula'}</h2><p>{page === 'Períodos' ? 'A Secretaria abre o período e encerra as inscrições quando necessário.' : 'Confira as datas e finalize a formação das turmas.'}</p></div>{!period && <button className="button button-quiet" onClick={() => setFormOpen(true)}>＋ Abrir / reabrir período</button>}</div><div className="period-admin"><div className="period-seal">◷</div><div className="period-info"><span className={`period-label ${period ? '' : 'closed'}`}><i /> {period ? 'Inscrições abertas' : 'Nenhum período aberto'}</span><h3>{period?.semestre || 'Configure um período'}</h3><p>{period ? `De ${new Date(period.inicio).toLocaleDateString('pt-BR')} até ${new Date(period.fim).toLocaleDateString('pt-BR')}` : 'Cadastre ou atualize as datas para iniciar as matrículas.'}</p></div><button className="button button-primary" disabled={!period} onClick={closePeriod}>Encerrar matrículas <span>↗</span></button></div></section> : null}
    {page === 'Pessoas' ? <section className="section-block"><div className="section-head"><div><div className="eyebrow">COMUNIDADE DO CAMPUS</div><h2>Pessoas cadastradas</h2><p>{people.length} contas com acesso ao portal.</p></div><button className="button button-primary" onClick={() => setFormOpen(true)}>＋ Cadastrar pessoa</button></div><div className="table-card"><div className="table-row table-header"><span>NOME</span><span>E-MAIL</span><span>PERFIL</span></div>{people.map(p => <div className="table-row" key={p.id}><span className="person-cell"><span className="avatar avatar-small">{p.nome.split(' ').map(x => x[0]).slice(0, 2).join('')}</span>{p.nome}</span><span>{p.email}</span><span className="tag-confirmed">{roleName(p.papel)}</span></div>)}</div></section> : null}
    {page === 'Cursos e disciplinas' ? <section className="section-block"><div className="section-head"><div><div className="eyebrow">CURRÍCULO ACADÊMICO</div><h2>Cursos e turmas</h2><p>A Secretaria organiza a oferta e define o professor responsável por cada turma.</p></div><button className="button button-primary" onClick={() => setFormOpen(true)}>＋ Novo cadastro</button></div><div className="course-groups">{courses.map((course, index) => { const courseClasses = classes.filter(item => item.cursoId === course.id); return <article className="course-group-card" key={course.id}><header className="course-group-header"><span className={`course-group-icon ${['mint', 'lavender', 'peach'][index % 3]}`}>▦</span><div><small>CURSO · {course.creditos} CRÉDITOS</small><h3>{course.nome}</h3></div><b>{courseClasses.length} {courseClasses.length === 1 ? 'turma' : 'turmas'}</b></header><div className="course-group-list">{courseClasses.map(discipline => <article className="managed-class-card" key={discipline.id}><div className="managed-class-top"><span className="code-pill">{discipline.codigo}</span><span className="managed-class-term">{discipline.semestre} · {discipline.creditos} créditos</span></div><h4>{discipline.nome}</h4><div className="managed-class-facts"><span><b>Professor</b>{people.find(person => person.id === discipline.professorId)?.nome || 'Não atribuído'}</span><span><b>Inscritos</b>{discipline.inscritos ?? 0} / {discipline.capacidade}</span></div><div className="teacher-assignment"><label htmlFor={`professor-${discipline.id}`}>Professor responsável</label><div><select id={`professor-${discipline.id}`} value={teacherByClass[discipline.id] ?? discipline.professorId ?? ''} onChange={event => setTeacherByClass({ ...teacherByClass, [discipline.id]: event.target.value })}><option value="">Selecione um professor</option>{people.filter(person => person.papel === 'PROFESSOR').map(person => <option key={person.id} value={person.id}>{person.nome}</option>)}</select><button className="button button-quiet" onClick={() => assignTeacher(discipline)}>Salvar</button></div></div></article>)}{!courseClasses.length && <div className="course-group-empty">Nenhuma turma cadastrada para este curso.</div>}</div></article>})}{classes.some(item => !courses.some(course => course.id === item.cursoId)) && <article className="course-group-card"><header className="course-group-header"><span className="course-group-icon peach">◈</span><div><small>OFERTA</small><h3>Turmas sem curso associado</h3></div></header><div className="course-group-list">{classes.filter(item => !courses.some(course => course.id === item.cursoId)).map(discipline => <div className="managed-class-card" key={discipline.id}><span className="code-pill">{discipline.codigo}</span><h4>{discipline.nome}</h4><div className="managed-class-facts"><span><b>Professor</b>{people.find(person => person.id === discipline.professorId)?.nome || 'Não atribuído'}</span><span><b>Inscritos</b>{discipline.inscritos ?? 0}</span></div></div>)}</div></article>}{!courses.length && <div className="empty-state">Cadastre um curso para organizar as turmas.</div>}</div></section> : null}
    {(page === 'Visão geral' || page === 'Períodos') && <div className="secretary-note"><span>✦</span><p><strong>Lembrete do sistema</strong> — disciplinas com menos de três inscritos serão canceladas no encerramento do período. A cobrança é notificada após a confirmação.</p></div>}
    {formOpen && <div className="modal-backdrop" onClick={() => setFormOpen(false)}><form className="manage-modal" onSubmit={saveRecord} onClick={event => event.stopPropagation()}>
      <button type="button" className="modal-close" onClick={() => setFormOpen(false)}>×</button>
      <div className="eyebrow">SECRETARIA ACADÊMICA · NOVO REGISTRO</div>
      <h2>{page === 'Pessoas' ? 'Cadastrar pessoa' : page === 'Períodos' || !period ? 'Abrir período' : 'Adicionar ao currículo'}</h2>
      {page === 'Pessoas' && <><label>Nome completo<input name="nome" required /></label><label>E-mail institucional<input name="email" type="email" required /></label><label>Senha inicial<input name="senha" type="password" minLength="8" required /></label><label>Perfil<select name="papel" defaultValue="ALUNO"><option value="ALUNO">Aluno</option><option value="PROFESSOR">Professor</option><option value="SECRETARIA">Secretaria</option></select></label><label>Matrícula ou registro<input name="identificadorAcademico" /></label></>}
      {page === 'Cursos e disciplinas' && <><label>Tipo de cadastro<select name="registro" defaultValue="disciplina" onChange={event => { const course = document.querySelector('.course-fields'); const subject = document.querySelector('.subject-fields'); const isCourse = event.target.value === 'curso'; if (course && subject) { course.hidden = !isCourse; subject.hidden = isCourse; course.querySelectorAll('input').forEach(input => { input.disabled = !isCourse }); subject.querySelectorAll('input,select').forEach(input => { input.disabled = isCourse }) } }}><option value="disciplina">Disciplina / turma</option><option value="curso">Curso</option></select></label><div className="subject-fields"><label>Semestre<input name="semestre" defaultValue={SEMESTRE} required /></label><label>Código automático<input value={nextCode} readOnly aria-readonly="true" /></label><label>Nome da disciplina<input name="nome" required /></label><label>Descrição<input name="descricao" /></label><label>Créditos<input name="creditos" type="number" min="1" defaultValue="3" required /></label><fieldset className="weekday-fields"><legend>Dias de aula</legend>{weekdays.map(day => <label key={day.id}><input type="checkbox" name="diasSemana" value={day.id} />{day.label}</label>)}</fieldset><div className="time-fields"><label>Início da aula<input name="horarioInicio" type="time" required /></label><label>Fim da aula<input name="horarioFim" type="time" required /></label></div><label>Professor responsável<select name="professorId" required defaultValue=""><option value="" disabled>Selecione</option>{people.filter(person => person.papel === 'PROFESSOR').map(person => <option key={person.id} value={person.id}>{person.nome}</option>)}</select></label><label>Curso<select name="cursoId" required defaultValue=""><option value="" disabled>Selecione</option>{courses.map(course => <option key={course.id} value={course.id}>{course.nome}</option>)}</select></label></div><div className="course-fields" hidden><label>Nome do curso<input name="nomeCurso" required disabled /></label><label>Créditos totais<input name="creditosCurso" type="number" min="1" defaultValue="120" required disabled /></label></div></>}
      {(page === 'Períodos' || !period) && <><label>Identificador do semestre<input name="semestre" defaultValue={SEMESTRE} required /></label><label>Início<input name="inicio" type="datetime-local" required /></label><label>Fim<input name="fim" type="datetime-local" required /></label></>}
      <button className="button button-primary button-wide" type="submit">Salvar cadastro <span>↗</span></button>
    </form></div>}
  </>
}
function roleName(role) { return ({ ALUNO: 'Aluno', PROFESSOR: 'Professor', SECRETARIA: 'Secretaria' })[role] || role }

export default App
