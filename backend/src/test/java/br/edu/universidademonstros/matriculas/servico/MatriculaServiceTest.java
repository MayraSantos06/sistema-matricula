package br.edu.universidademonstros.matriculas.servico;

import br.edu.universidademonstros.matriculas.api.dto.OpcoesMatriculaRequisicao;
import br.edu.universidademonstros.matriculas.dominio.Disciplina;
import br.edu.universidademonstros.matriculas.dominio.Inscricao;
import br.edu.universidademonstros.matriculas.dominio.PeriodoMatricula;
import br.edu.universidademonstros.matriculas.dominio.StatusPeriodo;
import br.edu.universidademonstros.matriculas.dominio.TipoOpcao;
import br.edu.universidademonstros.matriculas.repositorio.DisciplinaRepository;
import br.edu.universidademonstros.matriculas.repositorio.InscricaoRepository;
import br.edu.universidademonstros.matriculas.repositorio.PeriodoMatriculaRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class MatriculaServiceTest {
    @Mock private InscricaoRepository inscricoes;
    @Mock private DisciplinaRepository disciplinas;
    @Mock private PeriodoMatriculaRepository periodos;

    private MatriculaService servico;

    @BeforeEach
    void configurar() {
        servico = new MatriculaService(inscricoes, disciplinas, periodos);
        when(periodos.findBySemestre("2026.2")).thenReturn(Optional.of(new PeriodoMatricula(
                "2026.2", Instant.now().minusSeconds(60), Instant.now().plusSeconds(3600), StatusPeriodo.ABERTO)));
    }

    @Test
    void salvaQuatroOpcoesPrincipaisEDuasAlternativasNaOrdem() {
        List<String> principais = List.of("d1", "d2", "d3", "d4");
        List<String> alternativas = List.of("d5", "d6");
        List<String> ids = new ArrayList<>(principais);
        ids.addAll(alternativas);
        List<Disciplina> encontradas = ids.stream().map(id -> disciplina(id, "2026.2", true)).toList();
        when(disciplinas.findAllById(ids)).thenReturn(encontradas);
        when(inscricoes.countByDisciplinaIdAndSemestreAndStatusAndAlunoIdNot(anyString(), eq("2026.2"), any(), eq("aluno-1")))
                .thenReturn(0L);
        when(inscricoes.saveAll(anyList())).thenAnswer(chamada -> chamada.getArgument(0));

        List<Inscricao> salvas = servico.substituir("aluno-1", "2026.2",
                new OpcoesMatriculaRequisicao(principais, alternativas));

        ArgumentCaptor<List<Inscricao>> captor = ArgumentCaptor.forClass(List.class);
        verify(inscricoes).deleteByAlunoIdAndSemestre("aluno-1", "2026.2");
        verify(inscricoes).saveAll(captor.capture());
        assertEquals(6, salvas.size());
        assertEquals(List.of(1, 2, 3, 4, 5, 6), captor.getValue().stream().map(Inscricao::getOrdem).toList());
        assertEquals(List.of(TipoOpcao.PRIMEIRA_OPCAO, TipoOpcao.PRIMEIRA_OPCAO, TipoOpcao.PRIMEIRA_OPCAO,
                TipoOpcao.PRIMEIRA_OPCAO, TipoOpcao.ALTERNATIVA, TipoOpcao.ALTERNATIVA),
                captor.getValue().stream().map(Inscricao::getTipo).toList());
    }

    @Test
    void rejeitaQuantidadeIncorretaSemAlterarInscricoesExistentes() {
        var requisicao = new OpcoesMatriculaRequisicao(List.of("d1", "d2", "d3"), List.of());

        ErroDeDominio erro = assertThrows(ErroDeDominio.class,
                () -> servico.substituir("aluno-1", "2026.2", requisicao));

        assertEquals(400, erro.getStatus().value());
        verify(inscricoes, never()).deleteByAlunoIdAndSemestre(anyString(), anyString());
        verify(inscricoes, never()).saveAll(anyList());
    }

    @Test
    void rejeitaDisciplinaRepetidaEntreOpcoes() {
        var requisicao = new OpcoesMatriculaRequisicao(
                List.of("d1", "d2", "d3", "d4"), List.of("d4"));

        ErroDeDominio erro = assertThrows(ErroDeDominio.class,
                () -> servico.substituir("aluno-1", "2026.2", requisicao));

        assertTrue(erro.getMessage().contains("Não repita"));
        verify(disciplinas, never()).findAllById(anyIterable());
        verify(inscricoes, never()).deleteByAlunoIdAndSemestre(anyString(), anyString());
    }

    @Test
    void rejeitaDisciplinaSemVagasAntesDeExcluirEscolhasAnteriores() {
        List<String> ids = List.of("d1", "d2", "d3", "d4");
        List<Disciplina> encontradas = ids.stream().map(id -> disciplina(id, "2026.2", true)).toList();
        when(disciplinas.findAllById(ids)).thenReturn(encontradas);
        when(inscricoes.countByDisciplinaIdAndSemestreAndStatusAndAlunoIdNot(anyString(), eq("2026.2"), any(), eq("aluno-1")))
                .thenReturn(60L);

        ErroDeDominio erro = assertThrows(ErroDeDominio.class, () -> servico.substituir(
                "aluno-1", "2026.2", new OpcoesMatriculaRequisicao(ids, List.of())));

        assertEquals(409, erro.getStatus().value());
        verify(inscricoes, never()).deleteByAlunoIdAndSemestre(anyString(), anyString());
        verify(inscricoes, never()).saveAll(anyList());
    }

    @Test
    void bloqueiaCancelamentoQuandoPeriodoEstaFechado() {
        when(periodos.findBySemestre("2026.2")).thenReturn(Optional.of(new PeriodoMatricula(
                "2026.2", Instant.now().minusSeconds(3600), Instant.now().plusSeconds(3600), StatusPeriodo.ENCERRADO)));

        assertThrows(ErroDeDominio.class, () -> servico.cancelar("aluno-1", "2026.2"));

        verify(inscricoes, never()).deleteByAlunoIdAndSemestre(anyString(), anyString());
    }

    private Disciplina disciplina(String id, String semestre, boolean ativa) {
        Disciplina disciplina = mock(Disciplina.class);
        lenient().when(disciplina.getId()).thenReturn(id);
        when(disciplina.getSemestre()).thenReturn(semestre);
        when(disciplina.isAtiva()).thenReturn(ativa);
        lenient().when(disciplina.getCapacidade()).thenReturn(60);
        lenient().when(disciplina.getCodigo()).thenReturn(id.toUpperCase());
        return disciplina;
    }
}
