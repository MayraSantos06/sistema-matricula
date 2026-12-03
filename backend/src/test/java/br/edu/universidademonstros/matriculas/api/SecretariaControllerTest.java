package br.edu.universidademonstros.matriculas.api;

import br.edu.universidademonstros.matriculas.api.dto.DisciplinaCriacaoRequisicao;
import br.edu.universidademonstros.matriculas.dominio.Curso;
import br.edu.universidademonstros.matriculas.dominio.Disciplina;
import br.edu.universidademonstros.matriculas.dominio.Papel;
import br.edu.universidademonstros.matriculas.dominio.Usuario;
import br.edu.universidademonstros.matriculas.repositorio.CursoRepository;
import br.edu.universidademonstros.matriculas.repositorio.DisciplinaRepository;
import br.edu.universidademonstros.matriculas.repositorio.InscricaoRepository;
import br.edu.universidademonstros.matriculas.repositorio.PeriodoMatriculaRepository;
import br.edu.universidademonstros.matriculas.repositorio.UsuarioRepository;
import br.edu.universidademonstros.matriculas.servico.ErroDeDominio;
import br.edu.universidademonstros.matriculas.servico.FechamentoSemestreService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.List;
import java.util.ArrayList;
import java.util.Optional;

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
    @Mock private PasswordEncoder passwordEncoder;
    @Mock private FechamentoSemestreService fechamento;

    @Test
    void geraCodigoSequencialAoCriarDisciplina() {
        Usuario professor = mock(Usuario.class);
        when(professor.getPapel()).thenReturn(Papel.PROFESSOR);
        when(usuarios.findById("professor-1")).thenReturn(Optional.of(professor));
        Curso curso = new Curso("Engenharia de Sustos", 120, new ArrayList<>());
        when(cursos.findById("curso-1")).thenReturn(Optional.of(curso));
        when(disciplinas.findAll()).thenReturn(List.of(
                new Disciplina("2026.1", "MON101", "Introdução", "", 3, "professor-1", "curso-1"),
                new Disciplina("2026.2", "MON106", "Criaturas e Cultura", "", 2, "professor-1", "curso-1"),
                new Disciplina("2026.2", "BIO20", "Biologia", "", 2, "professor-1", "curso-1")));
        when(disciplinas.save(any(Disciplina.class))).thenAnswer(chamada -> chamada.getArgument(0));
        var controller = controller();

        Disciplina criada = controller.criarDisciplina(new DisciplinaCriacaoRequisicao(
                "2026.2", "História dos Sustos", "Panorama da universidade.", 3, "professor-1", "curso-1"));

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

    private SecretariaController controller() {
        return new SecretariaController(usuarios, disciplinas, cursos, periodos, inscricoes,
                passwordEncoder, fechamento);
    }
}
