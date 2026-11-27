package br.edu.universidademonstros.matriculas.api.dto;
import br.edu.universidademonstros.matriculas.dominio.Disciplina;
public record DisciplinaResposta(String id, String semestre, String codigo, String nome, String descricao,
                                 int creditos, String professorId, int capacidade, long inscritos, boolean ativa) {
    public static DisciplinaResposta de(Disciplina d, long inscritos) {
        return new DisciplinaResposta(d.getId(), d.getSemestre(), d.getCodigo(), d.getNome(), d.getDescricao(),
                d.getCreditos(), d.getProfessorId(), d.getCapacidade(), inscritos, d.isAtiva());
    }
}
