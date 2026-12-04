import { formatarMoeda, weekdayLabel } from "../constants.js"

export default function CourseCard({ course, index, selected, alternative, disabled, onSelect, onAlternative }) {
  const colors = ['mint', 'peach', 'lavender', 'yellow']
  const art = ['◉', '⌘', '✦', '◈', '✺', '✧'][index % 6]
  return <article className={`course-card ${selected ? 'course-selected' : ''}`}>
    <div className={`course-art ${colors[index % colors.length]}`}><span className="course-art-shape">{art}</span><span className="course-code">{course.codigo}</span></div>
      <div className="course-body"><div className="course-meta"><span>{course.creditos} CRÉDITOS</span><span className="seat-count"><i /> {Math.max(0, course.capacidade - course.inscritos)} vagas</span></div><h3>{course.nome}</h3>{course.descricao && <p>{course.descricao}</p>}<div className="course-schedule">◷ {course.diasSemana?.length ? course.diasSemana.map(weekdayLabel).join(' · ') : 'Dias não definidos'} · {course.horarioInicio?.slice(0, 5) || '—'}–{course.horarioFim?.slice(0, 5) || '—'}</div><div className="course-price"><strong>{formatarMoeda(course.valor)}</strong><small>valor da disciplina no semestre</small></div>
      <div className="course-actions"><button className={`select-course ${selected ? 'chosen' : ''}`} disabled={disabled} onClick={onSelect}>{selected ? '✓ Primeira opção' : alternative ? '↥ Primeira opção' : '＋ Escolher disciplina'}</button><button className={`alt-course ${alternative ? 'chosen-alt' : ''}`} disabled={disabled} onClick={onAlternative}>{alternative ? '✓ Alternativa' : selected ? '↥ Alternativa' : '＋ Alternativa'}</button></div>
    </div>
  </article>
}
