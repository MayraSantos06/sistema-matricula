package br.edu.universidademonstros.matriculas.api;

import br.edu.universidademonstros.matriculas.dominio.Disciplina;
import br.edu.universidademonstros.matriculas.dominio.Inscricao;
import br.edu.universidademonstros.matriculas.dominio.StatusInscricao;
import br.edu.universidademonstros.matriculas.dominio.Usuario;
import br.edu.universidademonstros.matriculas.repositorio.DisciplinaRepository;
import br.edu.universidademonstros.matriculas.repositorio.InscricaoRepository;
import br.edu.universidademonstros.matriculas.repositorio.UsuarioRepository;
import br.edu.universidademonstros.matriculas.servico.ErroDeDominio;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/professor")
@PreAuthorize("hasRole('PROFESSOR')")
public class ProfessorController {
    private final DisciplinaRepository disciplinas;
    private final InscricaoRepository inscricoes;
    private final UsuarioRepository usuarios;
    public ProfessorController(DisciplinaRepository disciplinas, InscricaoRepository inscricoes, UsuarioRepository usuarios) {
        this.disciplinas = disciplinas; this.inscricoes = inscricoes; this.usuarios = usuarios;
    }
    @GetMapping("/disciplinas") public List<Disciplina> disciplinas(@AuthenticationPrincipal Jwt jwt) {
        return disciplinas.findByProfessorId(jwt.getSubject());
    }
    @GetMapping("/disciplinas/{disciplinaId}/alunos") public List<AlunoDaTurma> alunos(@AuthenticationPrincipal Jwt jwt,
            @PathVariable String disciplinaId) {
        Disciplina disciplina = disciplinas.findById(disciplinaId)
                .orElseThrow(() -> new ErroDeDominio(HttpStatus.NOT_FOUND, "Disciplina não encontrada."));
        if (!disciplina.getProfessorId().equals(jwt.getSubject()))
            throw new ErroDeDominio(HttpStatus.FORBIDDEN, "Você não ministra esta disciplina.");
        return inscricoes.findByDisciplinaIdAndStatus(disciplinaId, StatusInscricao.CONFIRMADA).stream()
                .map(Inscricao::getAlunoId).map(id -> usuarios.findById(id).orElse(null))
                .filter(java.util.Objects::nonNull).map(u -> new AlunoDaTurma(u.getId(), u.getNome(), u.getIdentificadorAcademico()))
                .toList();
    }
    public record AlunoDaTurma(String id, String nome, String matricula) { }
}
