package br.edu.universidademonstros.matriculas.servico;

import br.edu.universidademonstros.matriculas.dominio.Disciplina;
import br.edu.universidademonstros.matriculas.dominio.Inscricao;
import br.edu.universidademonstros.matriculas.dominio.PeriodoMatricula;
import br.edu.universidademonstros.matriculas.dominio.StatusInscricao;
import br.edu.universidademonstros.matriculas.dominio.StatusPeriodo;
import br.edu.universidademonstros.matriculas.dominio.TipoOpcao;
import br.edu.universidademonstros.matriculas.repositorio.DisciplinaRepository;
import br.edu.universidademonstros.matriculas.repositorio.InscricaoRepository;
import br.edu.universidademonstros.matriculas.repositorio.PeriodoMatriculaRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class FechamentoSemestreServiceTest {
    @Mock private InscricaoRepository inscricoes;
    @Mock private DisciplinaRepository disciplinas;
    @Mock private PeriodoMatriculaRepository periodos;
    @Mock private CobrancaGateway cobranca;

    @Test
    void confirmaInscricoesDeDisciplinaComTresAlunosENotificaCobranca() {
        PeriodoMatricula periodo = periodoAberto();
        Disciplina disciplina = disciplina("d1", 60);
        List<Inscricao> lista = List.of(inscricao("a1", "d1", 1, TipoOpcao.PRIMEIRA_OPCAO),
                inscricao("a2", "d1", 1, TipoOpcao.PRIMEIRA_OPCAO),
                inscricao("a3", "d1", 1, TipoOpcao.PRIMEIRA_OPCAO));
        preparar(periodo, lista, List.of(disciplina));

        var resultado = servico().encerrar("2026.2");

        assertEquals(3, resultado.get("inscricoesConfirmadas"));
        assertEquals(0, resultado.get("disciplinasCanceladas"));
        assertTrue(lista.stream().allMatch(i -> i.getStatus() == StatusInscricao.CONFIRMADA));
        assertEquals(StatusPeriodo.ENCERRADO, periodo.getStatus());
        verify(cobranca, times(3)).notificar(eq("2026.2"), anyString(), eq(List.of("d1")));
        verify(inscricoes).saveAll(lista);
    }

    @Test
    void cancelaDisciplinaComMenosDeTresInscritosENaoCobraAlunos() {
        PeriodoMatricula periodo = periodoAberto();
        Disciplina disciplina = disciplina("d1", 60);
        List<Inscricao> lista = List.of(inscricao("a1", "d1", 1, TipoOpcao.PRIMEIRA_OPCAO),
                inscricao("a2", "d1", 1, TipoOpcao.PRIMEIRA_OPCAO));
        preparar(periodo, lista, List.of(disciplina));

        var resultado = servico().encerrar("2026.2");

        assertEquals(1, resultado.get("disciplinasCanceladas"));
        assertEquals(0, resultado.get("inscricoesConfirmadas"));
        assertTrue(lista.stream().allMatch(i -> i.getStatus() == StatusInscricao.DISCIPLINA_CANCELADA));
        verify(cobranca, never()).notificar(anyString(), anyString(), anyList());
        verify(disciplinas).save(disciplina);
    }

    @Test
    void usaAlternativaQuandoPrimeiraOpcaoNaoTemVaga() {
        PeriodoMatricula periodo = periodoAberto();
        Disciplina primeira = disciplina("d1", 2);
        Disciplina alternativa = disciplina("d2", 4);
        List<Inscricao> lista = new ArrayList<>(List.of(
                inscricao("a1", "d1", 1, TipoOpcao.PRIMEIRA_OPCAO),
                inscricao("a2", "d1", 1, TipoOpcao.PRIMEIRA_OPCAO),
                inscricao("a3", "d1", 1, TipoOpcao.PRIMEIRA_OPCAO),
                inscricao("a4", "d2", 1, TipoOpcao.PRIMEIRA_OPCAO),
                inscricao("a5", "d2", 1, TipoOpcao.PRIMEIRA_OPCAO),
                inscricao("a6", "d2", 1, TipoOpcao.PRIMEIRA_OPCAO),
                inscricao("a3", "d2", 5, TipoOpcao.ALTERNATIVA)));
        preparar(periodo, lista, List.of(primeira, alternativa));

        servico().encerrar("2026.2");

        assertEquals(StatusInscricao.CONFIRMADA, lista.get(0).getStatus());
        assertEquals(StatusInscricao.CONFIRMADA, lista.get(1).getStatus());
        assertEquals(StatusInscricao.ALTERNATIVA, lista.get(2).getStatus());
        assertEquals(StatusInscricao.CONFIRMADA, lista.get(6).getStatus());
    }

    @Test
    void naoEncerraUmPeriodoJaFechado() {
        PeriodoMatricula periodo = new PeriodoMatricula("2026.2", Instant.now().minusSeconds(60),
                Instant.now().plusSeconds(3600), StatusPeriodo.ENCERRADO);
        when(periodos.findBySemestre("2026.2")).thenReturn(Optional.of(periodo));

        assertThrows(ErroDeDominio.class, () -> servico().encerrar("2026.2"));

        verifyNoInteractions(inscricoes, disciplinas, cobranca);
    }

    @Test
    void sincronizaCobrancasDasMatriculasConfirmadasEmPeriodoJaEncerrado() {
        PeriodoMatricula periodo = new PeriodoMatricula("2026.2", Instant.now().minusSeconds(3600),
                Instant.now().minusSeconds(60), StatusPeriodo.ENCERRADO);
        when(periodos.findBySemestre("2026.2")).thenReturn(Optional.of(periodo));
        when(inscricoes.findBySemestreAndStatus("2026.2", StatusInscricao.CONFIRMADA)).thenReturn(List.of(
                inscricao("a1", "d1", 1, TipoOpcao.PRIMEIRA_OPCAO),
                inscricao("a1", "d2", 2, TipoOpcao.PRIMEIRA_OPCAO),
                inscricao("a2", "d3", 1, TipoOpcao.PRIMEIRA_OPCAO)));

        int alunos = servico().sincronizarCobrancas("2026.2");

        assertEquals(2, alunos);
        verify(cobranca).notificar(eq("2026.2"), eq("a1"), argThat(ids -> java.util.Set.copyOf(ids).equals(java.util.Set.of("d1", "d2"))));
        verify(cobranca).notificar("2026.2", "a2", List.of("d3"));
    }

    @Test
    void impedeSincronizarCobrancasComPeriodoAberto() {
        when(periodos.findBySemestre("2026.2")).thenReturn(Optional.of(periodoAberto()));

        assertThrows(ErroDeDominio.class, () -> servico().sincronizarCobrancas("2026.2"));

        verifyNoInteractions(inscricoes, cobranca);
    }

    private FechamentoSemestreService servico() {
        return new FechamentoSemestreService(inscricoes, disciplinas, periodos, cobranca);
    }

    private PeriodoMatricula periodoAberto() {
        return new PeriodoMatricula("2026.2", Instant.now().minusSeconds(60),
                Instant.now().plusSeconds(3600), StatusPeriodo.ABERTO);
    }

    private Disciplina disciplina(String id, int capacidade) {
        Disciplina disciplina = mock(Disciplina.class);
        when(disciplina.getId()).thenReturn(id);
        lenient().when(disciplina.getCapacidade()).thenReturn(capacidade);
        return disciplina;
    }

    private Inscricao inscricao(String alunoId, String disciplinaId, int ordem, TipoOpcao tipo) {
        return new Inscricao(alunoId, disciplinaId, "2026.2", ordem, tipo);
    }

    private void preparar(PeriodoMatricula periodo, List<Inscricao> lista, List<Disciplina> oferta) {
        when(periodos.findBySemestre("2026.2")).thenReturn(Optional.of(periodo));
        when(inscricoes.findBySemestreAndStatus("2026.2", StatusInscricao.PENDENTE)).thenReturn(lista);
        when(disciplinas.findBySemestreAndAtivaTrue("2026.2")).thenReturn(oferta);
        when(inscricoes.saveAll(lista)).thenReturn(lista);
    }
}
