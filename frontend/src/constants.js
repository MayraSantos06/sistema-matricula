export const SEMESTRE = '2026.2'
export const weekdays = [
  { id: 'SEGUNDA', label: 'Segunda' }, { id: 'TERCA', label: 'Terça' },
  { id: 'QUARTA', label: 'Quarta' }, { id: 'QUINTA', label: 'Quinta' },
  { id: 'SEXTA', label: 'Sexta' }, { id: 'SABADO', label: 'Sábado' },
]
export const weekdayLabel = id => weekdays.find(day => day.id === id)?.label || id
export const formatarMoeda = valor => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(Number(valor) || 0)
export const demo = [
  { email: 'mike@monstros.edu', senha: 'mike2026', papel: 'Aluno' },
  { email: 'boo@monstros.edu', senha: 'boo2026', papel: 'Boo' },
  { email: 'celia@monstros.edu', senha: 'celia2026', papel: 'Celia' },
  { email: 'randall@monstros.edu', senha: 'randall2026', papel: 'Randall' },
  { email: 'george@monstros.edu', senha: 'george2026', papel: 'George' },
  { email: 'fungus@monstros.edu', senha: 'fungus2026', papel: 'Fungus' },
  { email: 'sulley@monstros.edu', senha: 'sulley2026', papel: 'Professor' },
  { email: 'secretaria@monstros.edu', senha: 'roz2026', papel: 'Secretaria' },
]

export function roleName(role) { return ({ ALUNO: 'Aluno', PROFESSOR: 'Professor', SECRETARIA: 'Secretaria' })[role] || role }
