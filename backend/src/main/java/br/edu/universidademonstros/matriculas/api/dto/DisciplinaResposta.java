package br.edu.universidademonstros.matriculas.api.dto;
import br.edu.universidademonstros.matriculas.dominio.Disciplina;
public record DisciplinaResposta(String id, String semestre, String codigo, String nome, String descricao,
                                 int creditos, java.math.BigDecimal valor, String professorId, int capacidade, long inscritos, boolean ativa,
                                 java.util.List<String> diasSemana, String horarioInicio, String horarioFim) {
    public static DisciplinaResposta de(Disciplina d, long inscritos) {
        return new DisciplinaResposta(d.getId(), d.getSemestre(), d.getCodigo(), d.getNome(), d.getDescricao(),
                d.getCreditos(), d.getValor(), d.getProfessorId(), d.getCapacidade(), inscritos, d.isAtiva(), d.getDiasSemana(),
                d.getHorarioInicio(), d.getHorarioFim());
    }
}
