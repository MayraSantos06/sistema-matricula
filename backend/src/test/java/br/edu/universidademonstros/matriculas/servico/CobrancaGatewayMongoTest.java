package br.edu.universidademonstros.matriculas.servico;

import br.edu.universidademonstros.matriculas.dominio.NotificacaoCobranca;
import br.edu.universidademonstros.matriculas.repositorio.NotificacaoCobrancaRepository;
import org.junit.jupiter.api.Test;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.*;

class CobrancaGatewayMongoTest {
    private final NotificacaoCobrancaRepository repository = mock(NotificacaoCobrancaRepository.class);
    private final CobrancaGatewayMongo gateway = new CobrancaGatewayMongo(repository);

    @Test
    void salvaNotificacaoComDisciplinasConfirmadas() {
        when(repository.save(any())).thenAnswer(invocation -> invocation.getArgument(0));
        gateway.notificar("2026.2", "aluno-1", List.of("disciplina-1", "disciplina-2"));
        verify(repository).save(argThat(n -> n.getSemestre().equals("2026.2")
                && n.getAlunoId().equals("aluno-1")
                && n.getDisciplinasIds().equals(List.of("disciplina-1", "disciplina-2"))
                && n.getEnviadaEm() != null));
    }

    @Test
    void atualizaRegistroQuandoPeriodoEAlunoJaForamNotificados() {
        NotificacaoCobranca existente = new NotificacaoCobranca("2026.2", "aluno-1", List.of("antiga"), Instant.EPOCH);
        when(repository.findBySemestreAndAlunoId("2026.2", "aluno-1")).thenReturn(Optional.of(existente));
        when(repository.save(any())).thenAnswer(invocation -> invocation.getArgument(0));
        gateway.notificar("2026.2", "aluno-1", List.of("nova"));
        verify(repository).save(existente);
        assertEquals(List.of("nova"), existente.getDisciplinasIds());
        assertTrue(existente.getEnviadaEm().isAfter(Instant.EPOCH));
    }
}
