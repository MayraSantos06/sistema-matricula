package br.edu.universidademonstros.matriculas.servico;

import br.edu.universidademonstros.matriculas.dominio.*;
import br.edu.universidademonstros.matriculas.repositorio.*;
import org.springframework.stereotype.Service;
import java.math.BigDecimal;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class ResumoFinanceiroService {
    private final InscricaoRepository inscricoes;
    private final DisciplinaRepository disciplinas;
    private final UsuarioRepository usuarios;
    private final PeriodoMatriculaRepository periodos;
    private final PrecificacaoService precificacao;

    public ResumoFinanceiroService(InscricaoRepository inscricoes, DisciplinaRepository disciplinas,
            UsuarioRepository usuarios, PeriodoMatriculaRepository periodos, PrecificacaoService precificacao) {
        this.inscricoes = inscricoes;
        this.disciplinas = disciplinas;
        this.usuarios = usuarios;
        this.periodos = periodos;
        this.precificacao = precificacao;
    }

    public ResumoAluno consultarAluno(String alunoId, String semestre) {
        Usuario aluno = usuarios.findById(alunoId)
                .orElseThrow(() -> new ErroDeDominio(org.springframework.http.HttpStatus.NOT_FOUND, "Aluno não encontrado."));
        if (aluno.getPapel() != Papel.ALUNO)
            throw new ErroDeDominio(org.springframework.http.HttpStatus.FORBIDDEN, "Este resumo está disponível apenas para alunos.");
        boolean periodoAberto = periodoAberto(semestre);
        List<Inscricao> registros = obterInscricoes(semestre, periodoAberto).stream()
                .filter(i -> i.getAlunoId().equals(alunoId)).toList();
        Map<String, Disciplina> oferta = disciplinas.findBySemestre(semestre).stream()
                .collect(Collectors.toMap(Disciplina::getId, d -> d, (a, b) -> a));
        return montar(aluno, registros, oferta, periodoAberto);
    }

    public List<ResumoAluno> consultarSecretaria(String semestre) {
        boolean periodoAberto = periodoAberto(semestre);
        Map<String, List<Inscricao>> porAluno = obterInscricoes(semestre, periodoAberto).stream()
                .collect(Collectors.groupingBy(Inscricao::getAlunoId));
        Map<String, Disciplina> oferta = disciplinas.findBySemestre(semestre).stream()
                .collect(Collectors.toMap(Disciplina::getId, d -> d, (a, b) -> a));
        return usuarios.findAll().stream().filter(u -> u.getPapel() == Papel.ALUNO)
                .map(aluno -> montar(aluno, porAluno.getOrDefault(aluno.getId(), List.of()), oferta, periodoAberto))
                .toList();
    }

    private boolean periodoAberto(String semestre) {
        return periodos.findBySemestre(semestre).map(p -> p.getStatus() == StatusPeriodo.ABERTO).orElse(false);
    }

    private List<Inscricao> obterInscricoes(String semestre, boolean aberto) {
        StatusInscricao status = aberto ? StatusInscricao.PENDENTE : StatusInscricao.CONFIRMADA;
        return inscricoes.findBySemestreAndStatus(semestre, status);
    }

    private ResumoAluno montar(Usuario aluno, List<Inscricao> registros, Map<String, Disciplina> oferta, boolean aberto) {
        List<ItemFinanceiro> itens = new ArrayList<>();
        for (Inscricao registro : registros.stream().sorted(Comparator.comparingInt(Inscricao::getOrdem)).toList()) {
            Disciplina disciplina = oferta.get(registro.getDisciplinaId());
            if (disciplina == null) continue;
            boolean inclui = !aberto || registro.getTipo() == TipoOpcao.PRIMEIRA_OPCAO;
            itens.add(new ItemFinanceiro(disciplina.getId(), disciplina.getCodigo(), disciplina.getNome(),
                    registro.getTipo().name(), registro.getStatus().name(), precificacao.valorDaDisciplina(disciplina), inclui));
        }
        BigDecimal total = itens.stream().filter(ItemFinanceiro::incluidaNoTotal)
                .map(ItemFinanceiro::valor).reduce(BigDecimal.ZERO, BigDecimal::add);
        return new ResumoAluno(aluno.getId(), aluno.getNome(), aluno.getIdentificadorAcademico(),
                aberto ? "ESTIMATIVA" : "CONFIRMADO", itens, total.setScale(2, java.math.RoundingMode.HALF_UP));
    }

    public record ItemFinanceiro(String disciplinaId, String codigo, String nome, String tipo, String status,
            BigDecimal valor, boolean incluidaNoTotal) { }
    public record ResumoAluno(String alunoId, String nome, String matricula, String situacao,
            List<ItemFinanceiro> disciplinas, BigDecimal valorTotal) { }
}
