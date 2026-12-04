package br.edu.universidademonstros.matriculas.servico;

import br.edu.universidademonstros.matriculas.dominio.*;
import br.edu.universidademonstros.matriculas.repositorio.*;
import org.junit.jupiter.api.Test;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.*;

class ResumoFinanceiroServiceTest {
    private final InscricaoRepository inscricoes = mock(InscricaoRepository.class);
    private final DisciplinaRepository disciplinas = mock(DisciplinaRepository.class);
    private final UsuarioRepository usuarios = mock(UsuarioRepository.class);
    private final PeriodoMatriculaRepository periodos = mock(PeriodoMatriculaRepository.class);
    private final PrecificacaoService precificacao = new PrecificacaoService(new BigDecimal("125.00"));
    private final ResumoFinanceiroService service = new ResumoFinanceiroService(inscricoes, disciplinas, usuarios, periodos, precificacao);

    @Test
    void somaPrimeirasOpcoesEExibeValoresDasAlternativasSemIncluiLasNaPrevisao() {
        Usuario aluno = mock(Usuario.class);
        when(aluno.getId()).thenReturn("aluno-1");
        when(aluno.getNome()).thenReturn("Mike");
        when(aluno.getIdentificadorAcademico()).thenReturn("ALU-001");
        when(aluno.getPapel()).thenReturn(Papel.ALUNO);
        when(usuarios.findById("aluno-1")).thenReturn(Optional.of(aluno));
        when(periodos.findBySemestre("2026.2")).thenReturn(Optional.of(new PeriodoMatricula("2026.2", Instant.now(), Instant.now().plusSeconds(3600), StatusPeriodo.ABERTO)));
        Inscricao principal = new Inscricao("aluno-1", "d1", "2026.2", 1, TipoOpcao.PRIMEIRA_OPCAO);
        Inscricao alternativa = new Inscricao("aluno-1", "d2", "2026.2", 1, TipoOpcao.ALTERNATIVA);
        when(inscricoes.findBySemestreAndStatus("2026.2", StatusInscricao.PENDENTE)).thenReturn(List.of(principal, alternativa));
        Disciplina disciplina1 = disciplina("d1", "Técnicas de Sustos", new BigDecimal("360.00"));
        Disciplina disciplina2 = disciplina("d2", "Portas e Dimensões", new BigDecimal("420.00"));
        when(disciplinas.findBySemestre("2026.2")).thenReturn(List.of(disciplina1, disciplina2));

        var resumo = service.consultarAluno("aluno-1", "2026.2");

        assertEquals(new BigDecimal("360.00"), resumo.valorTotal());
        assertEquals(2, resumo.disciplinas().size());
        assertEquals(false, resumo.disciplinas().get(1).incluidaNoTotal());
    }

    private Disciplina disciplina(String id, String nome, BigDecimal valor) {
        Disciplina disciplina = mock(Disciplina.class);
        when(disciplina.getId()).thenReturn(id);
        when(disciplina.getNome()).thenReturn(nome);
        when(disciplina.getCodigo()).thenReturn(id.toUpperCase());
        when(disciplina.getValor()).thenReturn(valor);
        return disciplina;
    }
}
