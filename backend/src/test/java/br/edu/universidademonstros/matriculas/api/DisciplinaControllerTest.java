package br.edu.universidademonstros.matriculas.api;

import br.edu.universidademonstros.matriculas.dominio.Disciplina;
import br.edu.universidademonstros.matriculas.dominio.StatusInscricao;
import br.edu.universidademonstros.matriculas.repositorio.DisciplinaRepository;
import br.edu.universidademonstros.matriculas.repositorio.InscricaoRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class DisciplinaControllerTest {
    @Mock private DisciplinaRepository disciplinas;
    @Mock private InscricaoRepository inscricoes;

    @Test
    void listaApenasDisciplinasAtivasPorPadraoEContaInscritos() {
        Disciplina ativa = disciplina("d1", true);
        when(disciplinas.findBySemestreAndAtivaTrue("2026.2")).thenReturn(List.of(ativa));
        when(inscricoes.countByDisciplinaIdAndStatus("d1", StatusInscricao.PENDENTE)).thenReturn(2L);
        when(inscricoes.countByDisciplinaIdAndStatus("d1", StatusInscricao.CONFIRMADA)).thenReturn(1L);

        var resposta = new DisciplinaController(disciplinas, inscricoes).listar("2026.2", false);

        assertEquals(1, resposta.size());
        assertEquals(3, resposta.get(0).inscritos());
        assertTrue(resposta.get(0).ativa());
        verify(disciplinas).findBySemestreAndAtivaTrue("2026.2");
        verify(disciplinas, never()).findBySemestre("2026.2");
    }

    @Test
    void incluiDisciplinaInativaParaExibirHistoricoDeOpcoesCanceladas() {
        Disciplina inativa = disciplina("d-cancelada", false);
        when(disciplinas.findBySemestre("2026.2")).thenReturn(List.of(inativa));

        var resposta = new DisciplinaController(disciplinas, inscricoes).listar("2026.2", true);

        assertEquals(1, resposta.size());
        assertEquals("d-cancelada", resposta.get(0).id());
        assertFalse(resposta.get(0).ativa());
        verify(disciplinas).findBySemestre("2026.2");
        verify(disciplinas, never()).findBySemestreAndAtivaTrue("2026.2");
    }

    private Disciplina disciplina(String id, boolean ativa) {
        Disciplina disciplina = mock(Disciplina.class);
        when(disciplina.getId()).thenReturn(id);
        when(disciplina.getSemestre()).thenReturn("2026.2");
        when(disciplina.getCodigo()).thenReturn("MON101");
        when(disciplina.getNome()).thenReturn("Técnicas de Sustos");
        when(disciplina.getDescricao()).thenReturn("Fundamentos de performance.");
        when(disciplina.getCreditos()).thenReturn(4);
        when(disciplina.getProfessorId()).thenReturn("professor-1");
        when(disciplina.getCapacidade()).thenReturn(60);
        when(disciplina.isAtiva()).thenReturn(ativa);
        return disciplina;
    }
}
