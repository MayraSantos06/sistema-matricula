package br.edu.universidademonstros.matriculas.api;

import br.edu.universidademonstros.matriculas.api.dto.DisciplinaCriacaoRequisicao;
import br.edu.universidademonstros.matriculas.api.dto.PeriodoCriacaoRequisicao;
import br.edu.universidademonstros.matriculas.dominio.Curso;
import br.edu.universidademonstros.matriculas.dominio.Disciplina;
import br.edu.universidademonstros.matriculas.dominio.Inscricao;
import br.edu.universidademonstros.matriculas.dominio.Papel;
import br.edu.universidademonstros.matriculas.dominio.PeriodoMatricula;
import br.edu.universidademonstros.matriculas.dominio.StatusInscricao;
import br.edu.universidademonstros.matriculas.dominio.StatusPeriodo;
import br.edu.universidademonstros.matriculas.dominio.TipoOpcao;
import br.edu.universidademonstros.matriculas.dominio.Usuario;
import br.edu.universidademonstros.matriculas.repositorio.CursoRepository;
import br.edu.universidademonstros.matriculas.repositorio.DisciplinaRepository;
import br.edu.universidademonstros.matriculas.repositorio.InscricaoRepository;
import br.edu.universidademonstros.matriculas.repositorio.NotificacaoCobrancaRepository;
import br.edu.universidademonstros.matriculas.repositorio.PeriodoMatriculaRepository;
import br.edu.universidademonstros.matriculas.repositorio.UsuarioRepository;
import br.edu.universidademonstros.matriculas.servico.ErroDeDominio;
import br.edu.universidademonstros.matriculas.servico.FechamentoSemestreService;
import br.edu.universidademonstros.matriculas.servico.PrecificacaoService;
import br.edu.universidademonstros.matriculas.servico.ResumoFinanceiroService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.List;
import java.util.ArrayList;
import java.util.Optional;
import java.time.Instant;
import java.math.BigDecimal;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class SecretariaControllerTest {
    @Mock private UsuarioRepository usuarios;
    @Mock private DisciplinaRepository disciplinas;
    @Mock private CursoRepository cursos;
    @Mock private PeriodoMatriculaRepository periodos;
    @Mock private InscricaoRepository inscricoes;
    @Mock private NotificacaoCobrancaRepository notificacoesCobranca;
    @Mock private PasswordEncoder passwordEncoder;
    @Mock private FechamentoSemestreService fechamento;
    @Mock private PrecificacaoService precificacao;
    @Mock private ResumoFinanceiroService financeiro;

    @Test
    void geraCodigoSequencialAoCriarDisciplina() {
        Usuario professor = mock(Usuario.class);
        when(professor.getPapel()).thenReturn(Papel.PROFESSOR);
        when(usuarios.findById("professor-1")).thenReturn(Optional.of(professor));
        Curso curso = new Curso("Engenharia de Sustos", 120, new ArrayList<>());
        when(cursos.findById("curso-1")).thenReturn(Optional.of(curso));
        when(precificacao.valorCadastro(3, new BigDecimal("360.00"))).thenReturn(new BigDecimal("360.00"));
        when(disciplinas.findAll()).thenReturn(List.of(
                new Disciplina("2026.1", "MON101", "Introdução", "", 3, "professor-1", "curso-1"),
                new Disciplina("2026.2", "MON106", "Criaturas e Cultura", "", 2, "professor-1", "curso-1"),
                new Disciplina("2026.2", "BIO20", "Biologia", "", 2, "professor-1", "curso-1")));
        when(disciplinas.save(any(Disciplina.class))).thenAnswer(chamada -> chamada.getArgument(0));
        var controller = controller();

        Disciplina criada = controller.criarDisciplina(new DisciplinaCriacaoRequisicao(
                "2026.2", "História dos Sustos", "Panorama da universidade.", 3,
                List.of("SEGUNDA"), "14:00", "15:40", "professor-1", "curso-1", new BigDecimal("360.00")));

        assertEquals("MON107", criada.getCodigo());
        verify(cursos).save(curso);
    }

    @Test
    void permiteAlocarSomenteUmaPessoaComPerfilDeProfessor() {
        Usuario aluno = mock(Usuario.class);
        when(aluno.getPapel()).thenReturn(Papel.ALUNO);
        when(usuarios.findById("aluno-1")).thenReturn(Optional.of(aluno));

        assertThrows(ErroDeDominio.class, () -> controller().alocarProfessor("disciplina-1",
                new SecretariaController.ProfessorAlocacaoRequisicao("aluno-1")));

        verify(disciplinas, never()).save(any(Disciplina.class));
    }

    @Test
    void reabrePeriodoEReativaTurmasEOpcoesCanceladas() {
        PeriodoMatricula periodo = new PeriodoMatricula("2026.2", Instant.now().minusSeconds(3600),
                Instant.now().minusSeconds(10), StatusPeriodo.ENCERRADO);
        when(periodos.findBySemestre("2026.2")).thenReturn(Optional.of(periodo));
        Disciplina cancelada = new Disciplina("2026.2", "MON101", "Técnicas de Sustos", "", 4, "prof", "curso");
        cancelada.setAtiva(false);
        when(disciplinas.findBySemestre("2026.2")).thenReturn(List.of(cancelada));
        Inscricao inscricao = new Inscricao("aluno-1", "disciplina-1", "2026.2", 1, TipoOpcao.PRIMEIRA_OPCAO);
        inscricao.setStatus(StatusInscricao.DISCIPLINA_CANCELADA);
        when(inscricoes.findBySemestreAndStatus(eq("2026.2"), any(StatusInscricao.class)))
                .thenAnswer(chamada -> chamada.getArgument(1) == StatusInscricao.DISCIPLINA_CANCELADA ? List.of(inscricao) : List.of());

        controller().abrirPeriodo(new PeriodoCriacaoRequisicao("2026.2", Instant.now().minusSeconds(60), Instant.now().plusSeconds(3600)));

        assertEquals(StatusPeriodo.ABERTO, periodo.getStatus());
        assertTrue(cancelada.isAtiva());
        assertEquals(StatusInscricao.PENDENTE, inscricao.getStatus());
        verify(inscricoes).saveAll(List.of(inscricao));
    }

    private SecretariaController controller() {
        return new SecretariaController(usuarios, disciplinas, cursos, periodos, inscricoes,
                passwordEncoder, fechamento, notificacoesCobranca, precificacao, financeiro);
    }
}
