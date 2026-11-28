package br.edu.universidademonstros.matriculas.api;

import br.edu.universidademonstros.matriculas.api.dto.*;
import br.edu.universidademonstros.matriculas.dominio.*;
import br.edu.universidademonstros.matriculas.repositorio.*;
import br.edu.universidademonstros.matriculas.servico.ErroDeDominio;
import br.edu.universidademonstros.matriculas.servico.FechamentoSemestreService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/secretaria")
@PreAuthorize("hasRole('SECRETARIA')")
public class SecretariaController {
    private final UsuarioRepository usuarios;
    private final DisciplinaRepository disciplinas;
    private final CursoRepository cursos;
    private final PeriodoMatriculaRepository periodos;
    private final PasswordEncoder passwordEncoder;
    private final FechamentoSemestreService fechamento;
    public SecretariaController(UsuarioRepository usuarios, DisciplinaRepository disciplinas, CursoRepository cursos,
            PeriodoMatriculaRepository periodos, PasswordEncoder passwordEncoder, FechamentoSemestreService fechamento) {
        this.usuarios = usuarios; this.disciplinas = disciplinas; this.cursos = cursos; this.periodos = periodos;
        this.passwordEncoder = passwordEncoder; this.fechamento = fechamento;
    }

    @GetMapping("/usuarios") public List<UsuarioResumo> usuarios() {
        return usuarios.findAll().stream().map(u -> new UsuarioResumo(u.getId(), u.getNome(), u.getEmail(),
                u.getPapel().name(), u.getIdentificadorAcademico())).toList();
    }
    @PostMapping("/usuarios") @ResponseStatus(HttpStatus.CREATED)
    public UsuarioResumo criarUsuario(@Valid @RequestBody UsuarioCriacaoRequisicao req) {
        if (usuarios.findByEmailIgnoreCase(req.email()).isPresent())
            throw new ErroDeDominio(HttpStatus.CONFLICT, "Já existe uma conta com este e-mail.");
        Usuario salvo = usuarios.save(new Usuario(req.nome(), req.email(), passwordEncoder.encode(req.senha()),
                req.papel(), req.identificadorAcademico(), req.cursoId()));
        return new UsuarioResumo(salvo.getId(), salvo.getNome(), salvo.getEmail(), salvo.getPapel().name(), salvo.getIdentificadorAcademico());
    }
    @GetMapping("/cursos") public List<Curso> cursos() { return cursos.findAll(); }
    @PostMapping("/cursos") @ResponseStatus(HttpStatus.CREATED)
    public Curso criarCurso(@Valid @RequestBody CursoCriacaoRequisicao req) {
        return cursos.save(new Curso(req.nome(), req.creditos(), req.disciplinasIds() == null ? List.of() : req.disciplinasIds()));
    }
    @GetMapping("/disciplinas") public List<Disciplina> disciplinas() { return disciplinas.findAll(); }
    @PostMapping("/disciplinas") @ResponseStatus(HttpStatus.CREATED)
    public Disciplina criarDisciplina(@Valid @RequestBody DisciplinaCriacaoRequisicao req) {
        Usuario professor = usuarios.findById(req.professorId()).orElseThrow(() -> new ErroDeDominio(HttpStatus.NOT_FOUND, "Professor não encontrado."));
        if (professor.getPapel() != Papel.PROFESSOR) throw new ErroDeDominio(HttpStatus.BAD_REQUEST, "O usuário indicado não é professor.");
        Curso curso = cursos.findById(req.cursoId()).orElseThrow(() -> new ErroDeDominio(HttpStatus.NOT_FOUND, "Curso não encontrado."));
        Disciplina disciplina = disciplinas.save(new Disciplina(req.semestre(), req.codigo(), req.nome(), req.descricao(), req.creditos(), req.professorId(), req.cursoId()));
        curso.adicionarDisciplina(disciplina.getId());
        cursos.save(curso);
        return disciplina;
    }
    @PostMapping("/periodos") @ResponseStatus(HttpStatus.CREATED)
    public PeriodoMatricula abrirPeriodo(@Valid @RequestBody PeriodoCriacaoRequisicao req) {
        if (!req.fim().isAfter(req.inicio())) throw new ErroDeDominio(HttpStatus.BAD_REQUEST, "O fim deve ocorrer depois do início.");
        var existente = periodos.findBySemestre(req.semestre());
        if (existente.isPresent()) {
            PeriodoMatricula periodo = existente.get();
            if (periodo.estaAbertoEm(java.time.Instant.now()))
                throw new ErroDeDominio(HttpStatus.CONFLICT, "Este período já está aberto.");
            periodo.setInicio(req.inicio());
            periodo.setFim(req.fim());
            periodo.setStatus(StatusPeriodo.ABERTO);
            return periodos.save(periodo);
        }
        return periodos.save(new PeriodoMatricula(req.semestre(), req.inicio(), req.fim(), StatusPeriodo.ABERTO));
    }
    @PostMapping("/periodos/{semestre}/encerrar")
    public Map<String, Object> encerrar(@PathVariable String semestre) { return fechamento.encerrar(semestre); }

    public record UsuarioResumo(String id, String nome, String email, String papel, String identificadorAcademico) { }
}
