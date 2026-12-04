package br.edu.universidademonstros.matriculas.api;

import br.edu.universidademonstros.matriculas.api.dto.*;
import br.edu.universidademonstros.matriculas.dominio.*;
import br.edu.universidademonstros.matriculas.repositorio.*;
import br.edu.universidademonstros.matriculas.servico.ErroDeDominio;
import br.edu.universidademonstros.matriculas.servico.FechamentoSemestreService;
import br.edu.universidademonstros.matriculas.servico.PrecificacaoService;
import br.edu.universidademonstros.matriculas.servico.ResumoFinanceiroService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@RestController
@RequestMapping("/api/secretaria")
@PreAuthorize("hasRole('SECRETARIA')")
public class SecretariaController {
    private final UsuarioRepository usuarios;
    private final DisciplinaRepository disciplinas;
    private final CursoRepository cursos;
    private final PeriodoMatriculaRepository periodos;
    private final InscricaoRepository inscricoes;
    private final NotificacaoCobrancaRepository notificacoesCobranca;
    private final PasswordEncoder passwordEncoder;
    private final FechamentoSemestreService fechamento;
    private final PrecificacaoService precificacao;
    private final ResumoFinanceiroService financeiro;
    public SecretariaController(UsuarioRepository usuarios, DisciplinaRepository disciplinas, CursoRepository cursos,
            PeriodoMatriculaRepository periodos, InscricaoRepository inscricoes, PasswordEncoder passwordEncoder,
            FechamentoSemestreService fechamento, NotificacaoCobrancaRepository notificacoesCobranca,
            PrecificacaoService precificacao, ResumoFinanceiroService financeiro) {
        this.usuarios = usuarios; this.disciplinas = disciplinas; this.cursos = cursos; this.periodos = periodos;
        this.inscricoes = inscricoes; this.passwordEncoder = passwordEncoder; this.fechamento = fechamento;
        this.notificacoesCobranca = notificacoesCobranca;
        this.precificacao = precificacao;
        this.financeiro = financeiro;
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
    @GetMapping("/disciplinas") public List<DisciplinaAdministracao> disciplinas() {
        return disciplinas.findAll().stream().map(d -> new DisciplinaAdministracao(d.getId(), d.getSemestre(),
                d.getCodigo(), d.getNome(), d.getDescricao(), d.getCreditos(), d.getProfessorId(), d.getCursoId(),
                d.getCapacidade(), d.isAtiva(), d.getDiasSemana(), d.getHorarioInicio(), d.getHorarioFim(), precificacao.valorDaDisciplina(d), inscricoes.countByDisciplinaIdAndStatus(d.getId(), StatusInscricao.PENDENTE)
                + inscricoes.countByDisciplinaIdAndStatus(d.getId(), StatusInscricao.CONFIRMADA))).toList();
    }
    @PostMapping("/disciplinas") @ResponseStatus(HttpStatus.CREATED)
    public Disciplina criarDisciplina(@Valid @RequestBody DisciplinaCriacaoRequisicao req) {
        Usuario professor = usuarios.findById(req.professorId()).orElseThrow(() -> new ErroDeDominio(HttpStatus.NOT_FOUND, "Professor não encontrado."));
        if (professor.getPapel() != Papel.PROFESSOR) throw new ErroDeDominio(HttpStatus.BAD_REQUEST, "O usuário indicado não é professor.");
        Curso curso = cursos.findById(req.cursoId()).orElseThrow(() -> new ErroDeDominio(HttpStatus.NOT_FOUND, "Curso não encontrado."));
        var inicio = java.time.LocalTime.parse(req.horarioInicio());
        var fim = java.time.LocalTime.parse(req.horarioFim());
        if (!fim.isAfter(inicio)) throw new ErroDeDominio(HttpStatus.BAD_REQUEST, "O horário final deve ser depois do horário inicial.");
        java.util.Set<String> diasPermitidos = java.util.Set.of("SEGUNDA", "TERCA", "QUARTA", "QUINTA", "SEXTA", "SABADO");
        if (req.diasSemana().stream().anyMatch(dia -> !diasPermitidos.contains(dia)))
            throw new ErroDeDominio(HttpStatus.BAD_REQUEST, "Selecione dias válidos para a turma.");
        String codigo = proximoCodigoDisciplina();
        Disciplina disciplina = disciplinas.save(new Disciplina(req.semestre(), codigo, req.nome(), req.descricao(), req.creditos(), req.professorId(), req.cursoId(), req.diasSemana(), req.horarioInicio(), req.horarioFim(), precificacao.valorCadastro(req.creditos(), req.valor())));
        curso.adicionarDisciplina(disciplina.getId());
        cursos.save(curso);
        return disciplina;
    }
    @PutMapping("/disciplinas/{id}/professor")
    public Disciplina alocarProfessor(@PathVariable String id, @Valid @RequestBody ProfessorAlocacaoRequisicao req) {
        Usuario professor = usuarios.findById(req.professorId())
                .orElseThrow(() -> new ErroDeDominio(HttpStatus.NOT_FOUND, "Professor não encontrado."));
        if (professor.getPapel() != Papel.PROFESSOR)
            throw new ErroDeDominio(HttpStatus.BAD_REQUEST, "O usuário indicado não é professor.");
        Disciplina disciplina = disciplinas.findById(id)
                .orElseThrow(() -> new ErroDeDominio(HttpStatus.NOT_FOUND, "Disciplina não encontrada."));
        disciplina.setProfessorId(professor.getId());
        return disciplinas.save(disciplina);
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
            disciplinas.findBySemestre(req.semestre()).forEach(disciplina -> {
                disciplina.setAtiva(true);
                disciplinas.save(disciplina);
            });
            for (StatusInscricao status : StatusInscricao.values()) {
                if (status == StatusInscricao.PENDENTE) continue;
                List<Inscricao> opcoesAnteriores = inscricoes.findBySemestreAndStatus(req.semestre(), status);
                opcoesAnteriores.forEach(inscricao -> inscricao.setStatus(StatusInscricao.PENDENTE));
                if (!opcoesAnteriores.isEmpty()) inscricoes.saveAll(opcoesAnteriores);
            }
            return periodos.save(periodo);
        }
        return periodos.save(new PeriodoMatricula(req.semestre(), req.inicio(), req.fim(), StatusPeriodo.ABERTO));
    }
    @PostMapping("/periodos/{semestre}/encerrar")
    public Map<String, Object> encerrar(@PathVariable String semestre) { return fechamento.encerrar(semestre); }

    @GetMapping("/cobrancas/notificacoes")
    public List<NotificacaoCobrancaResposta> notificacoesCobranca(@RequestParam String semestre) {
        return notificacoesCobranca.findBySemestreOrderByEnviadaEmDesc(semestre).stream()
                .map(n -> new NotificacaoCobrancaResposta(n.getId(), n.getSemestre(), n.getAlunoId(), n.getDisciplinasIds(), n.getValoresDisciplinas(), n.getValorTotal(), n.getEnviadaEm()))
                .toList();
    }

    @GetMapping("/cobrancas/resumo")
    public List<ResumoFinanceiroService.ResumoAluno> resumoFinanceiro(@RequestParam String semestre) {
        return financeiro.consultarSecretaria(semestre);
    }

    @PostMapping("/cobrancas/notificacoes/{semestre}/sincronizar")
    public Map<String, Object> sincronizarCobrancas(@PathVariable String semestre) {
        return Map.of("semestre", semestre, "alunosNotificados", fechamento.sincronizarCobrancas(semestre));
    }

    private String proximoCodigoDisciplina() {
        int ultimoCodigo = disciplinas.findAll().stream().map(Disciplina::getCodigo)
                .filter(codigo -> codigo != null && codigo.matches("MON\\d+"))
                .mapToInt(codigo -> Integer.parseInt(codigo.substring(3))).max().orElse(100);
        return "MON" + String.format(java.util.Locale.ROOT, "%03d", ultimoCodigo + 1);
    }

    public record UsuarioResumo(String id, String nome, String email, String papel, String identificadorAcademico) { }
    public record DisciplinaAdministracao(String id, String semestre, String codigo, String nome, String descricao,
            int creditos, String professorId, String cursoId, int capacidade, boolean ativa,
            List<String> diasSemana, String horarioInicio, String horarioFim, java.math.BigDecimal valor, long inscritos) { }
    public record ProfessorAlocacaoRequisicao(@jakarta.validation.constraints.NotBlank String professorId) { }
    public record NotificacaoCobrancaResposta(String id, String semestre, String alunoId, List<String> disciplinasIds,
            Map<String, java.math.BigDecimal> valoresDisciplinas, java.math.BigDecimal valorTotal,
            java.time.Instant enviadaEm) { }
}
