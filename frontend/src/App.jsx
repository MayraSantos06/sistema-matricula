import { useEffect, useState } from 'react'
import { request } from './api.js'
import { demo, SEMESTRE } from './constants.js'
import StudentView from './views/StudentView.jsx'
import ProfessorView from './views/ProfessorView.jsx'
import SecretaryView from './views/SecretaryView.jsx'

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
  const publicLinks = ['Sobre a MU', 'Admissão', 'Acadêmicos']
  const links = session ? nav : publicLinks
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
    : role === 'PROFESSOR' ? ['Visão geral', 'Minhas turmas'] : ['Visão geral', 'Cursos e disciplinas', 'Pessoas', 'Períodos', 'Cobranças']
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

export default App
