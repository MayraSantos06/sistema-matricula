import { useEffect, useState } from "react"
import { request } from "../api.js"
import { SEMESTRE, weekdayLabel } from "../constants.js"
import Stat from "../components/Stat.jsx"

export default function ProfessorView({ page, setPage, session, notify, setError }) {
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
