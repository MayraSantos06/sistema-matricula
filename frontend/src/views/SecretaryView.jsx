import { useEffect, useState } from "react"
import { request } from "../api.js"
import { SEMESTRE, formatarMoeda, weekdays, roleName } from "../constants.js"
import Stat from "../components/Stat.jsx"

function FinanceTable({ rows }) {
  return <section className="section-block"><div className="section-head"><div><div className="eyebrow">PREVISÃO DE COBRANÇA</div><h2>Resumo financeiro por aluno</h2><p>Disciplinas e valores individuais. As alternativas só entram no total se substituírem uma opção principal.</p></div><span className="tag-confirmed">{rows.length} alunos</span></div><div className="table-card"><div className="table-row billing-table-row table-header"><span>ALUNO</span><span>DISCIPLINAS E VALORES</span><span>TOTAL DO SEMESTRE</span></div>{rows.map(row => <div className="table-row billing-table-row" key={row.alunoId}><span className="person-cell">{row.nome}<small>{row.matricula || 'Sem matrícula acadêmica'}</small></span><span>{row.disciplinas.length ? row.disciplinas.map(item => <span className="finance-item" key={item.disciplinaId}>{item.nome} · {formatarMoeda(item.valor)}{item.incluidaNoTotal ? '' : ' · reserva'}</span>) : 'Sem disciplinas selecionadas'}</span><strong>{formatarMoeda(row.valorTotal)}<small className="finance-state">{row.situacao === 'ESTIMATIVA' ? 'estimativa' : 'confirmado'}</small></strong></div>)}{!rows.length && <div className="empty-state">Nenhum aluno cadastrado para este semestre.</div>}</div></section>
}

export default function SecretaryView({ page, setPage, session, notify, setError }) {
  const [people, setPeople] = useState([])
  const [classes, setClasses] = useState([])
  const [courses, setCourses] = useState([])
  const [period, setPeriod] = useState(null)
  const [billingNotices, setBillingNotices] = useState([])
  const [financeSummaries, setFinanceSummaries] = useState([])
  const [formOpen, setFormOpen] = useState(false)
  const [teacherByClass, setTeacherByClass] = useState({})
  const nextCode = `MON${String(Math.max(100, ...classes.map(item => Number(item.codigo?.match(/^MON(\d+)$/)?.[1] || 0))) + 1).padStart(3, '0')}`
  async function load() {
    try {
      const [p, d, c, active] = await Promise.all([
        request('/secretaria/usuarios', { token: session.token }), request('/secretaria/disciplinas', { token: session.token }),
        request('/secretaria/cursos', { token: session.token }), request('/periodos/atual', { token: session.token }).catch(() => null),
      ]); setPeople(p); setClasses(d); setCourses(c); setPeriod(active)
      const semestre = active?.semestre || SEMESTRE
      const [notices, summaries] = await Promise.all([
        request(`/secretaria/cobrancas/notificacoes?semestre=${encodeURIComponent(semestre)}`, { token: session.token }),
        request(`/secretaria/cobrancas/resumo?semestre=${encodeURIComponent(semestre)}`, { token: session.token }),
      ])
      setBillingNotices(notices); setFinanceSummaries(summaries)
    } catch (e) { setError(e.message) }
  }
  useEffect(() => { load() }, [session.token])
  async function closePeriod() {
    if (!period) return
    setError('')
    try { const result = await request(`/secretaria/periodos/${period.semestre}/encerrar`, { token: session.token, method: 'POST' }); notify(`Semestre encerrado. ${result.inscricoesConfirmadas} matrículas confirmadas; ${result.disciplinasCanceladas} disciplinas canceladas.`); load() }
    catch (e) { setError(e.message) }
  }
  async function syncBilling() {
    setError('')
    try {
      const result = await request(`/secretaria/cobrancas/notificacoes/${encodeURIComponent(period?.semestre || SEMESTRE)}/sincronizar`, { token: session.token, method: 'POST' })
      notify(`${result.alunosNotificados} aluno(s) sincronizado(s) com cobranças.`)
      await load()
    } catch (e) { setError(e.message) }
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
        payload = { semestre: form.get('semestre'), nome: form.get('nome'), descricao: form.get('descricao'), creditos: Number(form.get('creditos')), valor: form.get('valor') ? Number(form.get('valor')) : null, diasSemana: form.getAll('diasSemana'), horarioInicio: form.get('horarioInicio'), horarioFim: form.get('horarioFim'), professorId: form.get('professorId'), cursoId: form.get('cursoId') }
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
    {page === 'Cobranças' && <FinanceTable rows={financeSummaries} />}
    {page === 'Cobranças' && <section className="section-block"><div className="section-head"><div><div className="eyebrow">INTEGRAÇÃO ACADÊMICO-FINANCEIRA</div><h2>Notificações enviadas</h2><p>Registros enviados ao módulo demonstrativo de cobrança após o fechamento de {period?.semestre || SEMESTRE}.</p></div><span className="tag-confirmed">{billingNotices.length} avisos</span></div><div className="table-card"><div className="table-row billing-table-row table-header"><span>ALUNO</span><span>DISCIPLINAS CONFIRMADAS</span><span>VALOR TOTAL</span></div>{billingNotices.map(notice => { const student = people.find(person => person.id === notice.alunoId); const names = notice.disciplinasIds.map(id => `${classes.find(item => item.id === id)?.nome || id} · ${formatarMoeda(notice.valoresDisciplinas?.[id])}`); return <div className="table-row billing-table-row" key={notice.id}><span className="person-cell">{student?.nome || 'Aluno'}<small>{student?.identificadorAcademico || ''}</small></span><span>{names.join(', ')}</span><strong>{formatarMoeda(notice.valorTotal)}<small className="finance-state">{new Date(notice.enviadaEm).toLocaleString('pt-BR')}</small></strong></div> })}{!billingNotices.length && <div className="empty-state">Nenhum aviso salvo para este semestre. Se ele já foi encerrado, sincronize as matrículas confirmadas para registrar os valores.</div>}</div>{!billingNotices.length && !period && <div className="section-head billing-sync"><p>Esta ação recupera matrículas confirmadas em períodos fechados antes da ativação do registro de cobranças.</p><button className="button button-primary" onClick={syncBilling}>Sincronizar matrículas confirmadas ↗</button></div>}<div className="secretary-note"><span>✦</span><p><strong>Modo demonstrativo</strong> — as disciplinas e os totais são calculados pelo serviço financeiro; os avisos enviados também guardam os valores no MongoDB.</p></div></section>}
    {(page === 'Visão geral' || page === 'Períodos') && <div className="secretary-note"><span>✦</span><p><strong>Lembrete do sistema</strong> — disciplinas com menos de três inscritos serão canceladas no encerramento do período. A cobrança é notificada após a confirmação.</p></div>}
    {formOpen && <div className="modal-backdrop" onClick={() => setFormOpen(false)}><form className="manage-modal" onSubmit={saveRecord} onClick={event => event.stopPropagation()}>
      <button type="button" className="modal-close" onClick={() => setFormOpen(false)}>×</button>
      <div className="eyebrow">SECRETARIA ACADÊMICA · NOVO REGISTRO</div>
      <h2>{page === 'Pessoas' ? 'Cadastrar pessoa' : page === 'Períodos' || !period ? 'Abrir período' : 'Adicionar ao currículo'}</h2>
      {page === 'Pessoas' && <><label>Nome completo<input name="nome" required /></label><label>E-mail institucional<input name="email" type="email" required /></label><label>Senha inicial<input name="senha" type="password" minLength="8" required /></label><label>Perfil<select name="papel" defaultValue="ALUNO"><option value="ALUNO">Aluno</option><option value="PROFESSOR">Professor</option><option value="SECRETARIA">Secretaria</option></select></label><label>Matrícula ou registro<input name="identificadorAcademico" /></label></>}
      {page === 'Cursos e disciplinas' && <><label>Tipo de cadastro<select name="registro" defaultValue="disciplina" onChange={event => { const course = document.querySelector('.course-fields'); const subject = document.querySelector('.subject-fields'); const isCourse = event.target.value === 'curso'; if (course && subject) { course.hidden = !isCourse; subject.hidden = isCourse; course.querySelectorAll('input').forEach(input => { input.disabled = !isCourse }); subject.querySelectorAll('input,select').forEach(input => { input.disabled = isCourse }) } }}><option value="disciplina">Disciplina / turma</option><option value="curso">Curso</option></select></label><div className="subject-fields"><label>Semestre<input name="semestre" defaultValue={SEMESTRE} required /></label><label>Código automático<input value={nextCode} readOnly aria-readonly="true" /></label><label>Nome da disciplina<input name="nome" required /></label><label>Descrição<input name="descricao" /></label><label>Créditos<input name="creditos" type="number" min="1" defaultValue="3" required /></label><label>Valor personalizado (R$)<input name="valor" type="number" min="0.01" step="0.01" placeholder="Opcional" /></label><small className="form-help">Sem valor personalizado, o sistema calcula R$ 125,00 por crédito.</small><fieldset className="weekday-fields"><legend>Dias de aula</legend>{weekdays.map(day => <label key={day.id}><input type="checkbox" name="diasSemana" value={day.id} />{day.label}</label>)}</fieldset><div className="time-fields"><label>Início da aula<input name="horarioInicio" type="time" required /></label><label>Fim da aula<input name="horarioFim" type="time" required /></label></div><label>Professor responsável<select name="professorId" required defaultValue=""><option value="" disabled>Selecione</option>{people.filter(person => person.papel === 'PROFESSOR').map(person => <option key={person.id} value={person.id}>{person.nome}</option>)}</select></label><label>Curso<select name="cursoId" required defaultValue=""><option value="" disabled>Selecione</option>{courses.map(course => <option key={course.id} value={course.id}>{course.nome}</option>)}</select></label></div><div className="course-fields" hidden><label>Nome do curso<input name="nomeCurso" required disabled /></label><label>Créditos totais<input name="creditosCurso" type="number" min="1" defaultValue="120" required disabled /></label></div></>}
      {(page === 'Períodos' || !period) && <><label>Identificador do semestre<input name="semestre" defaultValue={SEMESTRE} required /></label><label>Início<input name="inicio" type="datetime-local" required /></label><label>Fim<input name="fim" type="datetime-local" required /></label></>}
      <button className="button button-primary button-wide" type="submit">Salvar cadastro <span>↗</span></button>
    </form></div>}
  </>
}
