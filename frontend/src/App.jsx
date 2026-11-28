import { useEffect, useState } from 'react'
import { request } from './api.js'

const SEMESTRE = '2026.2'
const demo = [
  { email: 'mike@monstros.edu', senha: 'mike2026', papel: 'Aluno' },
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
  const utilityLinks = ['APPLY TO MU', 'ALUNOS', 'DOCENTES E FUNCIONÁRIOS', 'ALUMNI']
  return <>
    <div className="utility-strip"><div className="site-width">{utilityLinks.map(item => <button key={item} onClick={() => openInfo(item)}>{item}</button>)}<span className="utility-right">MONSTROS UNIDOS · CAMPUS CENTRAL</span></div></div>
    <header className="institution-masthead"><div className="site-width masthead-inner"><button type="button" className="brand-home" aria-label="Voltar ao início" onClick={() => session ? setPage('Visão geral') : document.getElementById('portal-access')?.scrollIntoView({ behavior: 'smooth' })}><Brand /></button><div className="masthead-seal"><span>◉</span><div><strong>UNIVERSIDADE MONSTROS</strong><small>EXCELÊNCIA EM SUSTOS DESDE 1961</small></div></div>{session && <div className="account-stamp"><b>{session.nome}</b><small>{roleLabel(session.papel)}</small><button onClick={logout}>Sair ↗</button></div>}</div></header>
    <nav className="legacy-nav"><div className="site-width legacy-links">{links.map(item => session && nav.includes(item)
      ? <button key={item} className={page === item ? 'selected' : ''} onClick={() => setPage(item)}>{item}</button>
      : <button key={item} onClick={() => openInfo(item)}>{item}</button>)}</div></nav>
  </>
}

function CampusRails({ nav, page, setPage, openInfo }) {
  const events = [
    { tag: 'HOJE · 19H', title: 'Noite de cinema', text: 'O Mundo dos Monstros no auditório MU.' },
    { tag: 'AMANHÃ · 9H', title: 'Feira de estágios', text: 'Encontre sua próxima grande oportunidade.' },
    { tag: 'SEXTA · 16H', title: 'Rali das fraternidades', text: 'Uma tradição monstruosa no gramado.' },
  ]
  return <>
    <aside className="campus-left-rail">
      <div className="rail-heading">ACESSO RÁPIDO</div>
      <div className="rail-menu">{nav.map((item, i) => <button key={item} className={page === item ? 'current' : ''} onClick={() => setPage(item)}><span>{['▣', '◈', '✦', '▤'][i % 4]}</span>{item}</button>)}</div>
      <article className="rail-promo promo-store"><small>LOJA DA MU</small><strong>Mostre suas<br />cores.</strong><span>CAMISETAS · CANECAS · MAIS</span><button onClick={() => openInfo('Loja MU')}>Visitar a loja ↗</button></article>
      <article className="rail-promo promo-history"><small>HISTÓRIA DA MU</small><strong>Uma tradição<br />monstruosa.</strong><button onClick={() => openInfo('História da MU')}>Conheça o campus ↗</button></article>
      <div className="rail-note"><b>VOCÊ SABIA?</b><p>As portas do campus levam a mais de mil mundos possíveis.</p></div>
    </aside>
    <aside className="events-rail"><div className="events-heading">EVENTOS DA MU</div>{events.map(event => <button className="event-card event-card-button" key={event.title} onClick={() => openInfo(event.title, event.text)}><small>{event.tag}</small><strong>{event.title}</strong><p>{event.text}</p></button>)}<article className="event-promo"><span>◉</span><small>VIDA NO CAMPUS</small><strong>Encontre<br />sua turma.</strong><button onClick={() => openInfo('Vida no campus')}>Ver atividades ↗</button></article><button className="event-footer" onClick={() => openInfo('Agenda completa', 'Noite de cinema · hoje às 19h. Feira de estágios · amanhã às 9h. Rali das fraternidades · sexta às 16h.')}>AGENDA COMPLETA <span>→</span></button></aside>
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
      <h1>Seu próximo<br /><em>grande susto</em><br />começa aqui.</h1>
      <p className="login-intro">Entre no portal e prepare seu próximo semestre na Universidade Monstros.</p>
      <form onSubmit={entrar} className="login-form">
        <label>E-mail institucional<input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="voce@monstros.edu" required /></label>
        <label>Senha<input type="password" value={senha} onChange={e => setSenha(e.target.value)} placeholder="Sua senha" required /></label>
        {erro && <div className="alert alert-error">{erro}</div>}
        <button className="button button-primary button-wide" disabled={carregando}>{carregando ? 'Abrindo as portas…' : 'Entrar no portal'} <span>↗</span></button>
      </form>
      <div className="demo-box">
        <div className="demo-heading"><span>◈</span><strong>Contas para demonstração</strong></div>
        <div className="demo-pills">{demo.map(item => <button key={item.papel} onClick={() => { setEmail(item.email); setSenha(item.senha) }}>{item.papel}</button>)}</div>
        <small>Ative <code>DEMO_MODE=true</code> na API para criar essas contas.</small>
      </div>
    </section>
    <aside className="login-aside">
      <div className="moon" /><div className="monster-orbit orbit-a" /><div className="monster-orbit orbit-b" />
      <div className="hero-art" aria-hidden="true"><div className="monster-horn horn-left" /><div className="monster-horn horn-right" /><div className="monster-body"><div className="monster-eye eye-left"><i /></div><div className="monster-eye eye-right"><i /></div><div className="monster-smile" /></div><div className="monster-foot foot-left" /><div className="monster-foot foot-right" /><div className="spark spark-a">✦</div><div className="spark spark-b">✧</div></div>
      <div className="aside-copy"><span>UMA UNIVERSIDADE</span><h2>fora do<br />comum.</h2><p>Descubra suas disciplinas, encontre sua turma e faça parte de algo monstruoso.</p></div>
      <div className="aside-footer"><span>MONSTROS UNIDOS, CAMPUS CENTRAL</span><span>DESDE 1961</span></div>
    </aside>
  </main>
}

function App() {
  const [session, setSession] = useState(() => {
    try { return JSON.parse(localStorage.getItem('um-session')) } catch { return null }
  })
  const [page, setPage] = useState('Visão geral')
  const [toast, setToast] = useState('')
  const [info, setInfo] = useState(null)
  function openInfo(title, description) {
    const content = description || ({
      'Sobre a MU': 'A Universidade Monstros é referência na formação de profissionais da área de sustos, com tradição desde 1961.',
      'Admissão': 'As informações de ingresso e matrícula são oferecidas pela secretaria acadêmica. Entre no portal para consultar sua situação.',
      'Acadêmicos': 'No portal, alunos consultam disciplinas e opções; professores acessam suas turmas; a secretaria administra cursos e períodos.',
      'Vida no campus': 'O campus reúne eventos, atividades estudantis, cinema, feiras e tradições das fraternidades.',
      'Loja MU': 'A loja do campus reúne produtos oficiais da Universidade Monstros, como camisetas, canecas e lembranças.',
      'História da MU': 'Desde 1961, a Universidade Monstros prepara talentos para transformar energia monstruosa em grandes sustos.',
      'APPLY TO MU': 'Para informações de ingresso, consulte a secretaria acadêmica ou entre no portal da universidade.',
      'ALUNOS': 'O portal do aluno permite consultar disciplinas, selecionar opções e acompanhar a matrícula.',
      'DOCENTES E FUNCIONÁRIOS': 'Professores consultam suas turmas. A secretaria gerencia pessoas, cursos, disciplinas e períodos.',
      'ALUMNI': 'A comunidade de ex-alunos mantém viva a tradição da Universidade Monstros no mundo todo.',
    })[title] || 'Consulte a secretaria acadêmica para mais informações sobre esta atividade.'
    setInfo({ title, description: content })
  }
  function login(data) { localStorage.setItem('um-session', JSON.stringify(data)); setSession(data) }
  function logout() { localStorage.removeItem('um-session'); setSession(null) }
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
  const nav = role === 'ALUNO' ? ['Visão geral', 'Disciplinas', 'Minhas opções'] : role === 'PROFESSOR' ? ['Visão geral', 'Minhas turmas'] : ['Visão geral', 'Cursos e disciplinas', 'Pessoas', 'Períodos']
  return <div className="app-shell">
    <InstitutionalHeader session={session} nav={nav} page={page} setPage={item => { setPage(item); setError('') }} logout={logout} openInfo={openInfo} />
    <main className="classic-page site-width">
      <div className="classic-breadcrumb"><span>INÍCIO</span> / PORTAL ACADÊMICO / {page.toUpperCase()} <b>SEMESTRE {period?.semestre || SEMESTRE}</b></div>
      <div className="portal-columns">
        <CampusRails nav={nav} page={page} setPage={item => { setPage(item); setError('') }} openInfo={openInfo} />
        <section className="content-wrap portal-center">
          {error && <div className="alert alert-error">{error}</div>}
          {role === 'ALUNO' && <StudentView page={page} setPage={setPage} session={session} period={period} periodError={periodError} periodLoading={periodLoading} notify={notify} setError={setError} />}
          {role === 'PROFESSOR' && <ProfessorView page={page} setPage={setPage} session={session} notify={notify} setError={setError} />}
          {role === 'SECRETARIA' && <SecretaryView page={page} session={session} notify={notify} setError={setError} />}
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
  const [saved, setSaved] = useState(false)
  const [loading, setLoading] = useState(true)
  const open = period?.status === 'ABERTO'
  const currentSemester = period?.semestre || SEMESTRE
  async function refresh() {
    setLoading(true); setError('')
    try {
      const [list, mine] = await Promise.all([
        request(`/disciplinas?semestre=${encodeURIComponent(currentSemester)}`, { token: session.token }),
        request(`/matriculas/minhas?semestre=${encodeURIComponent(currentSemester)}`, { token: session.token }).catch(() => []),
      ])
      setClasses(list)
      setSelected(mine.filter(item => item.tipo === 'PRIMEIRA_OPCAO').sort((a, b) => a.ordem - b.ordem).map(item => item.disciplinaId))
      setAlternatives(mine.filter(item => item.tipo === 'ALTERNATIVA').sort((a, b) => a.ordem - b.ordem).map(item => item.disciplinaId))
      setSaved(mine.length > 0)
    } catch (e) { setError(e.message) } finally { setLoading(false) }
  }
  useEffect(() => { refresh() }, [session.token, currentSemester])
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
      await request(`/matriculas/minhas?semestre=${encodeURIComponent(currentSemester)}`, { token: session.token, method: 'PUT', body: JSON.stringify({ primeirasOpcoes: selected, alternativas }) })
      setSaved(true); notify('Suas opções foram salvas com sucesso!'); refresh()
    } catch (e) { setError(e.message) }
  }
  async function cancel() {
    setError('')
    try { await request(`/matriculas/minhas?semestre=${encodeURIComponent(currentSemester)}`, { token: session.token, method: 'DELETE' }); setSelected([]); setAlternatives([]); setSaved(false); notify('Suas opções foram canceladas.') }
    catch (e) { setError(e.message) }
  }
  const selectedCourses = classes.filter(course => selected.includes(course.id) || alternatives.includes(course.id))
  const primaryCourses = classes.filter(course => selected.includes(course.id))
  const alternativeCourses = classes.filter(course => alternatives.includes(course.id))
  if (loading) return <div className="loading-state">Abrindo as portas do campus…</div>
  const welcome = <div className="welcome-row"><div><div className="eyebrow">PORTAL DO ALUNO · SEMESTRE {currentSemester}</div><h1>{page === 'Visão geral' ? `Olá, ${session.nome.split(' ')[0]}` : page}<span className="heading-dot">.</span></h1><p>{page === 'Visão geral' ? 'Seu próximo semestre começa com boas escolhas.' : page === 'Disciplinas' ? 'Consulte a oferta e organize suas preferências.' : 'Confira as disciplinas que você selecionou.'}</p></div><div className="welcome-badge"><span>✦</span><div><small>STATUS DA MATRÍCULA</small><strong>{saved ? 'Opções enviadas' : 'Aguardando escolhas'}</strong></div></div></div>
  if (page === 'Disciplinas') return <>
    {welcome}
    <div className="catalog-toolbar"><div><strong>Catálogo {currentSemester}</strong><small>Escolha quatro primeiras opções e até duas alternativas. Clique novamente para remover ou mudar a categoria.</small></div><div className="choice-count"><b>{selected.length}/4</b> principais <span>·</span> <b>{alternatives.length}/2</b> alternativas</div></div>
    {!open && <div className="selection-notice"><strong>{periodLoading ? 'Verificando período de matrícula…' : 'Matrículas indisponíveis'}</strong><span>{periodLoading ? 'Aguarde enquanto consultamos a secretaria.' : periodError ? `A API não encontrou período aberto (${periodError}). Entre como Secretaria, acesse Períodos e abra ou reabra ${currentSemester}.` : 'O período está fechado. Entre como Secretaria, acesse Períodos e abra ou reabra este semestre.'}</span></div>}
    <div className="course-grid catalog-grid">{classes.map((course, index) => <CourseCard key={course.id} course={course} index={index} selected={selected.includes(course.id)} alternative={alternatives.includes(course.id)} disabled={!open} onSelect={() => toggle(course.id, 'main')} onAlternative={() => toggle(course.id, 'alt')} />)}{!classes.length && <div className="empty-state">Nenhuma disciplina disponível para este semestre. Confira a conexão da API e peça à secretaria para cadastrar a oferta.</div>}</div>
    <div className="bottom-action"><div><strong>{selected.length}/4 primeiras opções <span>·</span> {alternatives.length}/2 alternativas</strong><small>{selected.length === 4 ? 'Pronto para salvar suas escolhas.' : `Faltam ${Math.max(0, 4 - selected.length)} escolhas principais.`}</small></div><div className="action-buttons"><button className="button button-quiet" disabled={!saved || !open} onClick={cancel}>Cancelar opções</button><button className="button button-primary" disabled={!open || selected.length !== 4} onClick={save}>{saved ? 'Atualizar escolhas' : 'Salvar escolhas'} <span>↗</span></button></div></div>
  </>
  if (page === 'Minhas opções') return <>
    {welcome}
    <div className="option-summary"><span className="option-summary-icon">◈</span><div><strong>{selected.length} primeiras opções e {alternatives.length} alternativas</strong><small>{selectedCourses.reduce((sum, course) => sum + course.creditos, 0)} créditos principais · {open ? 'Período de edição aberto' : 'Período encerrado'}</small></div><button className="button button-quiet" onClick={() => setPage('Disciplinas')}>Editar opções</button></div>
    <div className="choice-columns"><section className="choice-panel"><div className="choice-panel-title"><span>01</span><div><strong>Primeiras opções</strong><small>Quatro disciplinas principais</small></div></div>{primaryCourses.length ? primaryCourses.map((course, index) => <div className="choice-row" key={course.id}><b>{String(index + 1).padStart(2, '0')}</b><span>{course.nome}<small>{course.codigo} · {course.creditos} créditos</small></span><i>Principal</i></div>) : <div className="empty-state">Você ainda não selecionou as primeiras opções.</div>}</section><section className="choice-panel alternatives-panel"><div className="choice-panel-title"><span>02</span><div><strong>Alternativas</strong><small>Até duas opções de reserva</small></div></div>{alternativeCourses.length ? alternativeCourses.map((course, index) => <div className="choice-row" key={course.id}><b>{String(index + 1).padStart(2, '0')}</b><span>{course.nome}<small>{course.codigo} · {course.creditos} créditos</small></span><i>Reserva</i></div>) : <div className="empty-state">Nenhuma alternativa selecionada.</div>}</section></div>
    {saved && open && <div className="bottom-action"><div><strong>Quer rever sua grade?</strong><small>Você pode alterar ou cancelar antes do encerramento.</small></div><div className="action-buttons"><button className="button button-quiet" onClick={cancel}>Cancelar matrícula</button><button className="button button-primary" onClick={() => setPage('Disciplinas')}>Alterar escolhas ↗</button></div></div>}
  </>
  return <>
    {welcome}
    <div className="student-banner"><div className="banner-pattern">✦ <span>✧</span> ✦</div><div className="banner-content"><span className="banner-kicker">SEMESTRE 2026.2 · MATRÍCULAS</span><h2>Seu semestre. Suas escolhas.</h2><p>Quatro primeiras opções, até duas alternativas. Monte sua grade para o próximo período.</p><button className="button button-light" onClick={() => setPage('Disciplinas')}>Explorar disciplinas <span>→</span></button></div><div className="banner-character"><div className="mini-eye eye-one"><i /></div><div className="mini-eye eye-two"><i /></div><div className="mini-grin" /></div><div className="banner-sticker">CAMPUS<br /><b>2026.2</b></div></div>
    <div className="stats-grid"><Stat icon="▦" label="PRIMEIRAS OPÇÕES" value={`${selected.length} / 4`} foot="disciplinas principais" accent="mint" /><Stat icon="◷" label="ALTERNATIVAS" value={`${alternatives.length} / 2`} foot="opções de reserva" accent="lavender" /><Stat icon="▤" label="CRÉDITOS PREVISTOS" value={primaryCourses.reduce((sum, course) => sum + course.creditos, 0)} foot="créditos principais" accent="peach" /><Stat icon="◉" label="PERÍODO" value={open ? 'Aberto' : 'Fechado'} foot={open && period?.fim ? `até ${new Date(period.fim).toLocaleDateString('pt-BR')}` : 'consulte a secretaria'} accent="yellow" /></div>
    <section className="section-block"><div className="section-head"><div><div className="eyebrow">RESUMO DO SEMESTRE</div><h2>Minha grade</h2><p>{saved ? 'Suas opções já foram registradas.' : 'Comece escolhendo suas disciplinas.'}</p></div><button className="button button-quiet" onClick={() => setPage('Minhas opções')}>Ver minhas opções →</button></div>{selectedCourses.length ? <div className="overview-choice-list">{selectedCourses.slice(0, 4).map(course => <div className="choice-row" key={course.id}><b>{selected.includes(course.id) ? '★' : '☆'}</b><span>{course.nome}<small>{course.codigo} · {course.creditos} créditos</small></span><i>{selected.includes(course.id) ? 'Principal' : 'Alternativa'}</i></div>)}</div> : <div className="empty-state">Sua grade está vazia. Explore o catálogo para começar.</div>}</section>
    <div className="overview-actions"><button onClick={() => setPage('Disciplinas')}><span>▦</span><strong>Explorar disciplinas</strong><small>Veja a oferta completa do semestre</small><b>→</b></button><button onClick={() => setPage('Minhas opções')}><span>◈</span><strong>Revisar minhas opções</strong><small>Acompanhe suas escolhas principais e reservas</small><b>→</b></button></div>
  </>
}

function Stat({ icon, label, value, foot, accent }) { return <div className="stat-card"><span className={`stat-icon ${accent}`}>{icon}</span><div className="stat-label">{label}</div><div className="stat-value">{value}</div><div className="stat-foot">{foot}</div></div> }

function CourseCard({ course, index, selected, alternative, disabled, onSelect, onAlternative }) {
  const colors = ['mint', 'peach', 'lavender', 'yellow']
  const art = ['◉', '⌘', '✦', '◈', '✺', '✧'][index % 6]
  return <article className={`course-card ${selected ? 'course-selected' : ''}`}>
    <div className={`course-art ${colors[index % colors.length]}`}><span className="course-art-shape">{art}</span><span className="course-code">{course.codigo}</span></div>
    <div className="course-body"><div className="course-meta"><span>{course.creditos} CRÉDITOS</span><span className="seat-count"><i /> {Math.max(0, course.capacidade - course.inscritos)} vagas</span></div><h3>{course.nome}</h3><p>{course.descricao || 'Uma nova aventura espera por você neste semestre.'}</p><div className="course-teacher">◉ <span>Docente da Universidade Monstros</span></div>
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
  const welcome = <div className="welcome-row"><div><div className="eyebrow">CORPO DOCENTE · CAMPUS CENTRAL</div><h1>{page === 'Visão geral' ? `Bom dia, ${session.nome.split(' ')[0]}` : 'Minhas turmas'}<span className="heading-dot">.</span></h1><p>{page === 'Visão geral' ? 'Acompanhe sua atividade e acesse suas turmas.' : 'Selecione uma disciplina para consultar a lista de alunos.'}</p></div><div className="welcome-badge"><span>◉</span><div><small>SUAS TURMAS</small><strong>{classes.length} disciplinas</strong></div></div></div>
  if (page === 'Visão geral') return <>{welcome}
    <div className="student-banner faculty-banner"><div className="banner-content"><span className="banner-kicker">ÁREA DO PROFESSOR</span><h2>O conhecimento é<br />um superpoder.</h2><p>Suas turmas e estudantes de 2026.2.</p><button className="button button-light" onClick={() => setPage('Minhas turmas')}>Abrir minhas turmas →</button></div><div className="banner-character faculty-character"><div className="mini-eye eye-one"><i /></div><div className="mini-eye eye-two"><i /></div><div className="mini-grin" /></div></div>
    <div className="stats-grid"><Stat icon="▦" label="DISCIPLINAS" value={classes.length} foot="vinculadas ao seu perfil" accent="mint" /><Stat icon="◈" label="SEMESTRE LETIVO" value={SEMESTRE} foot="período acadêmico atual" accent="lavender" /></div>
    <section className="section-block"><div className="section-head"><div><div className="eyebrow">ACESSO RÁPIDO</div><h2>Suas disciplinas</h2><p>Entre em uma turma para ver os alunos confirmados.</p></div></div><div className="overview-actions"><button onClick={() => setPage('Minhas turmas')}><span>◉</span><strong>{classes.length ? classes[0].nome : 'Nenhuma turma vinculada'}</strong><small>{classes.length ? 'Ver disciplinas e listas de alunos' : 'A secretaria pode vincular disciplinas ao seu perfil'}</small><b>→</b></button></div></section>
  </>
  return <>{welcome}<section className="section-block"><div className="section-head"><div><div className="eyebrow">ENSINO · {SEMESTRE}</div><h2>{current ? `Alunos · ${current.nome}` : 'Disciplinas que ministro'}</h2><p>{current ? `${students.length} estudantes nesta turma` : 'Selecione uma disciplina para abrir a lista da turma.'}</p></div>{current && <button className="button button-quiet" onClick={() => setCurrent(null)}>← Voltar às turmas</button>}</div>
      {current ? <div className="table-card"><div className="table-row table-header"><span>ALUNO</span><span>MATRÍCULA</span><span>STATUS</span></div>{students.length ? students.map(s => <div className="table-row" key={s.id}><span className="person-cell"><span className="avatar avatar-small">{s.nome.split(' ').map(p => p[0]).slice(0, 2).join('')}</span>{s.nome}</span><span>{s.matricula || '—'}</span><span className="tag-confirmed">Matriculado</span></div>) : <div className="empty-state">A lista da turma será disponibilizada após o fechamento das matrículas.</div>}</div> : <div className="course-grid">{classes.map((course, i) => <button className="faculty-course" key={course.id} onClick={() => roster(course)}><span className={`faculty-icon ${['mint', 'peach', 'lavender'][i % 3]}`}>✦</span><span><small>{course.codigo} · {course.creditos} CRÉDITOS</small><strong>{course.nome}</strong><em>Ver lista de alunos ↗</em></span><b>→</b></button>)}{!classes.length && <div className="empty-state">Nenhuma disciplina vinculada ao seu usuário.</div>}</div>}
    </section></>
}

function SecretaryView({ page, session, notify, setError }) {
  const [people, setPeople] = useState([])
  const [classes, setClasses] = useState([])
  const [courses, setCourses] = useState([])
  const [period, setPeriod] = useState(null)
  const [formOpen, setFormOpen] = useState(false)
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
  async function saveRecord(event) {
    event.preventDefault(); setError('')
    const form = new FormData(event.currentTarget)
    let endpoint = ''; let payload = {}
    if (page === 'Pessoas') {
      endpoint = '/secretaria/usuarios'
      payload = { nome: form.get('nome'), email: form.get('email'), senha: form.get('senha'), papel: form.get('papel'), identificadorAcademico: form.get('identificadorAcademico'), cursoId: form.get('cursoId') || null }
    } else if (page === 'Cursos e disciplinas') {
      if (form.get('registro') === 'disciplina') {
        endpoint = '/secretaria/disciplinas'
        payload = { semestre: form.get('semestre'), codigo: form.get('codigo'), nome: form.get('nome'), descricao: form.get('descricao'), creditos: Number(form.get('creditos')), professorId: form.get('professorId'), cursoId: form.get('cursoId') }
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
  return <><div className="welcome-row"><div><div className="eyebrow">SECRETARIA ACADÊMICA · CAMPUS CENTRAL</div><h1>{page === 'Visão geral' ? `Bom dia, ${session.nome}` : page}<span className="heading-dot">.</span></h1><p>{page === 'Visão geral' ? 'O campus está organizado. Veja o que precisa da sua atenção.' : page === 'Pessoas' ? 'Consulte e cadastre alunos, docentes e equipe.' : page === 'Períodos' ? 'Controle as datas de matrícula e o fechamento semestral.' : 'Mantenha cursos e disciplinas em ordem.'}</p></div><div className="welcome-badge"><span>✦</span><div><small>SEMESTRE EM GESTÃO</small><strong>{period?.semestre || SEMESTRE}</strong></div></div></div>
    {page === 'Visão geral' && <><div className="secretary-banner"><div><span className="banner-kicker">PAINEL DA SECRETARIA</span><h2>O campus em<br />boas mãos.</h2><p>Gerencie a vida acadêmica da Universidade Monstros.</p></div><div className="office-seal">UM<br /><span>✦</span></div></div>
    <div className="stats-grid"><Stat icon="♙" label="PESSOAS" value={people.length} foot="alunos e equipe" accent="mint" /><Stat icon="▦" label="DISCIPLINAS" value={classes.length} foot="em todos os semestres" accent="lavender" /><Stat icon="▤" label="CURSOS" value={courses.length} foot="currículos cadastrados" accent="peach" /><Stat icon="◷" label="PERÍODO" value={period ? 'Aberto' : 'Fechado'} foot={period?.semestre || 'nenhum ativo'} accent="yellow" /></div></>}
    {page === 'Visão geral' || page === 'Períodos' ? <section className="section-block"><div className="section-head"><div><div className="eyebrow">OPERAÇÃO SEMESTRAL</div><h2>{page === 'Períodos' ? 'Gerenciar períodos' : 'Período de matrícula'}</h2><p>{page === 'Períodos' ? 'Abra ou reabra um período e encerre as inscrições em andamento.' : 'Confira o período ativo e finalize a formação das turmas.'}</p></div>{!period && <button className="button button-quiet" onClick={() => setFormOpen(true)}>＋ Abrir / reabrir período</button>}</div><div className="period-admin"><div className="period-seal">◷</div><div className="period-info"><span className={`period-label ${period ? '' : 'closed'}`}><i /> {period ? 'Inscrições abertas' : 'Nenhum período aberto'}</span><h3>{period?.semestre || 'Configure um período'}</h3><p>{period ? `De ${new Date(period.inicio).toLocaleDateString('pt-BR')} até ${new Date(period.fim).toLocaleDateString('pt-BR')}` : 'Cadastre ou atualize as datas para iniciar as matrículas.'}</p></div><button className="button button-primary" disabled={!period} onClick={closePeriod}>Encerrar matrículas <span>↗</span></button></div></section> : null}
    {page === 'Pessoas' ? <section className="section-block"><div className="section-head"><div><div className="eyebrow">COMUNIDADE DO CAMPUS</div><h2>Pessoas cadastradas</h2><p>{people.length} contas com acesso ao portal.</p></div><button className="button button-primary" onClick={() => setFormOpen(true)}>＋ Cadastrar pessoa</button></div><div className="table-card"><div className="table-row table-header"><span>NOME</span><span>E-MAIL</span><span>PERFIL</span></div>{people.map(p => <div className="table-row" key={p.id}><span className="person-cell"><span className="avatar avatar-small">{p.nome.split(' ').map(x => x[0]).slice(0, 2).join('')}</span>{p.nome}</span><span>{p.email}</span><span className="tag-confirmed">{roleName(p.papel)}</span></div>)}</div></section> : null}
    {page === 'Cursos e disciplinas' ? <section className="section-block"><div className="section-head"><div><div className="eyebrow">CURRÍCULO ACADÊMICO</div><h2>Oferta de disciplinas</h2><p>{classes.length} disciplinas em {courses.length} cursos.</p></div><button className="button button-primary" onClick={() => setFormOpen(true)}>＋ Novo cadastro</button></div><div className="table-card"><div className="table-row table-header"><span>CÓDIGO</span><span>DISCIPLINA</span><span>SEMESTRE</span></div>{classes.map(c => <div className="table-row" key={c.id}><span className="code-pill">{c.codigo}</span><span>{c.nome}</span><span>{c.semestre}</span></div>)}</div></section> : null}
    {(page === 'Visão geral' || page === 'Períodos') && <div className="secretary-note"><span>✦</span><p><strong>Lembrete do sistema</strong> — disciplinas com menos de três inscritos serão canceladas no encerramento do período. A cobrança é notificada após a confirmação.</p></div>}
    {formOpen && <div className="modal-backdrop" onClick={() => setFormOpen(false)}><form className="manage-modal" onSubmit={saveRecord} onClick={event => event.stopPropagation()}>
      <button type="button" className="modal-close" onClick={() => setFormOpen(false)}>×</button>
      <div className="eyebrow">SECRETARIA ACADÊMICA · NOVO REGISTRO</div>
      <h2>{page === 'Pessoas' ? 'Cadastrar pessoa' : page === 'Períodos' || !period ? 'Abrir período' : 'Adicionar ao currículo'}</h2>
      {page === 'Pessoas' && <><label>Nome completo<input name="nome" required /></label><label>E-mail institucional<input name="email" type="email" required /></label><label>Senha inicial<input name="senha" type="password" minLength="8" required /></label><label>Perfil<select name="papel" defaultValue="ALUNO"><option value="ALUNO">Aluno</option><option value="PROFESSOR">Professor</option><option value="SECRETARIA">Secretaria</option></select></label><label>Matrícula ou registro<input name="identificadorAcademico" /></label></>}
      {page === 'Cursos e disciplinas' && <><label>Tipo de cadastro<select name="registro" defaultValue="disciplina" onChange={event => { const course = document.querySelector('.course-fields'); const subject = document.querySelector('.subject-fields'); const isCourse = event.target.value === 'curso'; if (course && subject) { course.hidden = !isCourse; subject.hidden = isCourse; course.querySelectorAll('input').forEach(input => { input.disabled = !isCourse }); subject.querySelectorAll('input,select').forEach(input => { input.disabled = isCourse }) } }}><option value="disciplina">Disciplina</option><option value="curso">Curso</option></select></label><div className="subject-fields"><label>Semestre<input name="semestre" defaultValue={SEMESTRE} required /></label><label>Código<input name="codigo" placeholder="MON107" required /></label><label>Nome da disciplina<input name="nome" required /></label><label>Descrição<input name="descricao" /></label><label>Créditos<input name="creditos" type="number" min="1" defaultValue="3" required /></label><label>Professor<select name="professorId" required defaultValue=""><option value="" disabled>Selecione</option>{people.filter(person => person.papel === 'PROFESSOR').map(person => <option key={person.id} value={person.id}>{person.nome}</option>)}</select></label><label>Curso<select name="cursoId" required defaultValue=""><option value="" disabled>Selecione</option>{courses.map(course => <option key={course.id} value={course.id}>{course.nome}</option>)}</select></label></div><div className="course-fields" hidden><label>Nome do curso<input name="nomeCurso" required disabled /></label><label>Créditos totais<input name="creditosCurso" type="number" min="1" defaultValue="120" required disabled /></label></div></>}
      {(page === 'Períodos' || !period) && <><label>Identificador do semestre<input name="semestre" defaultValue={SEMESTRE} required /></label><label>Início<input name="inicio" type="datetime-local" required /></label><label>Fim<input name="fim" type="datetime-local" required /></label></>}
      <button className="button button-primary button-wide" type="submit">Salvar cadastro <span>↗</span></button>
    </form></div>}
  </>
}
function roleName(role) { return ({ ALUNO: 'Aluno', PROFESSOR: 'Professor', SECRETARIA: 'Secretaria' })[role] || role }

export default App
