package br.edu.universidademonstros.matriculas.servico;

import br.edu.universidademonstros.matriculas.dominio.NotificacaoCobranca;
import br.edu.universidademonstros.matriculas.dominio.Disciplina;
import br.edu.universidademonstros.matriculas.repositorio.DisciplinaRepository;
import br.edu.universidademonstros.matriculas.repositorio.NotificacaoCobrancaRepository;
import org.junit.jupiter.api.Test;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.math.BigDecimal;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.*;

class CobrancaGatewayMongoTest {
    private final NotificacaoCobrancaRepository repository = mock(NotificacaoCobrancaRepository.class);
    private final DisciplinaRepository disciplinas = mock(DisciplinaRepository.class);
    private final PrecificacaoService precificacao = new PrecificacaoService(new BigDecimal("125.00"));
    private final CobrancaGatewayMongo gateway = new CobrancaGatewayMongo(repository, disciplinas, precificacao);

    @Test
    void salvaNotificacaoComDisciplinasConfirmadas() {
        when(repository.save(any())).thenAnswer(invocation -> invocation.getArgument(0));
        Disciplina disciplina = mock(Disciplina.class);
        when(disciplina.getId()).thenReturn("disciplina-1");
        when(disciplina.getValor()).thenReturn(new BigDecimal("360.00"));
        when(disciplinas.findAllById(anyIterable())).thenReturn(List.of(disciplina));
        gateway.notificar("2026.2", "aluno-1", List.of("disciplina-1", "disciplina-2"));
        verify(repository).save(argThat(n -> n.getSemestre().equals("2026.2")
                && n.getAlunoId().equals("aluno-1")
                && n.getDisciplinasIds().equals(List.of("disciplina-1", "disciplina-2"))
                && n.getValorTotal().compareTo(new BigDecimal("360.00")) == 0
                && n.getEnviadaEm() != null));
    }

    @Test
    void atualizaRegistroQuandoPeriodoEAlunoJaForamNotificados() {
        NotificacaoCobranca existente = new NotificacaoCobranca("2026.2", "aluno-1", List.of("antiga"), Instant.EPOCH);
        when(repository.findBySemestreAndAlunoId("2026.2", "aluno-1")).thenReturn(Optional.of(existente));
        when(repository.save(any())).thenAnswer(invocation -> invocation.getArgument(0));
        Disciplina disciplina = mock(Disciplina.class);
        when(disciplina.getId()).thenReturn("nova");
        when(disciplina.getCreditos()).thenReturn(2);
        when(disciplina.getValor()).thenReturn(null);
        when(disciplinas.findAllById(anyIterable())).thenReturn(List.of(disciplina));
        gateway.notificar("2026.2", "aluno-1", List.of("nova"));
        verify(repository).save(existente);
        assertEquals(List.of("nova"), existente.getDisciplinasIds());
        assertEquals(0, existente.getValorTotal().compareTo(new BigDecimal("250.00")));
        assertTrue(existente.getEnviadaEm().isAfter(Instant.EPOCH));
    }
}
