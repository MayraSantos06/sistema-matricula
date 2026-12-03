package br.edu.universidademonstros.matriculas.servico;

import br.edu.universidademonstros.matriculas.dominio.*;
import br.edu.universidademonstros.matriculas.repositorio.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class FechamentoSemestreService {
    private final InscricaoRepository inscricoes;
    private final DisciplinaRepository disciplinas;
    private final PeriodoMatriculaRepository periodos;
    private final CobrancaGateway cobranca;
    public FechamentoSemestreService(InscricaoRepository inscricoes, DisciplinaRepository disciplinas,
            PeriodoMatriculaRepository periodos, CobrancaGateway cobranca) {
        this.inscricoes = inscricoes; this.disciplinas = disciplinas; this.periodos = periodos; this.cobranca = cobranca;
    }

    public Map<String, Object> encerrar(String semestre) {
        PeriodoMatricula periodo = periodos.findBySemestre(semestre)
                .orElseThrow(() -> new ErroDeDominio(HttpStatus.NOT_FOUND, "Período não encontrado."));
        if (periodo.getStatus() != StatusPeriodo.ABERTO)
            throw new ErroDeDominio(HttpStatus.CONFLICT, "O período já foi encerrado ou ainda não foi aberto.");
        List<Inscricao> pendentes = inscricoes.findBySemestreAndStatus(semestre, StatusInscricao.PENDENTE);
        Map<String, List<Inscricao>> porDisciplina = pendentes.stream().collect(Collectors.groupingBy(Inscricao::getDisciplinaId));
        List<Disciplina> oferta = disciplinas.findBySemestreAndAtivaTrue(semestre);
        Set<String> ativas = new HashSet<>();
        int canceladas = 0;
        for (Disciplina disciplina : oferta) {
            List<Inscricao> demanda = porDisciplina.getOrDefault(disciplina.getId(), List.of());
            boolean podeAbrir = demanda.size() >= 3;
            disciplina.setAtiva(podeAbrir);
            disciplinas.save(disciplina);
            if (podeAbrir) ativas.add(disciplina.getId());
            else {
                demanda.forEach(i -> i.setStatus(StatusInscricao.DISCIPLINA_CANCELADA));
                canceladas++;
            }
        }

        // Primeiras opções ocupam as vagas antes das alternativas.
        Map<String, Integer> vagasUsadas = new HashMap<>();
        Map<String, List<Inscricao>> porAluno = pendentes.stream().collect(Collectors.groupingBy(Inscricao::getAlunoId));
        porAluno.values().forEach(opcoes -> opcoes.forEach(i -> {
            if (ativas.contains(i.getDisciplinaId())) i.setStatus(StatusInscricao.ALTERNATIVA);
        }));
        for (Disciplina disciplina : oferta) {
            if (!ativas.contains(disciplina.getId())) continue;
            List<Inscricao> primeiras = porDisciplina.getOrDefault(disciplina.getId(), List.of()).stream()
                    .filter(i -> i.getTipo() == TipoOpcao.PRIMEIRA_OPCAO)
                    .sorted(Comparator.comparing(Inscricao::getCriadaEm).thenComparing(Inscricao::getOrdem)).toList();
            int limite = Math.min(disciplina.getCapacidade(), primeiras.size());
            for (int i = 0; i < primeiras.size(); i++) {
                if (i < limite) {
                    primeiras.get(i).setStatus(StatusInscricao.CONFIRMADA);
                    vagasUsadas.merge(disciplina.getId(), 1, Integer::sum);
                }
            }
        }

        // Alternativas só substituem uma primeira opção que não pôde ser confirmada.
        for (List<Inscricao> opcoes : porAluno.values()) {
            long naoAtendidas = opcoes.stream().filter(i -> i.getTipo() == TipoOpcao.PRIMEIRA_OPCAO
                    && i.getStatus() != StatusInscricao.CONFIRMADA).count();
            Set<String> confirmadasDoAluno = opcoes.stream().filter(i -> i.getStatus() == StatusInscricao.CONFIRMADA)
                    .map(Inscricao::getDisciplinaId).collect(Collectors.toSet());
            for (Inscricao alternativa : opcoes.stream().filter(i -> i.getTipo() == TipoOpcao.ALTERNATIVA)
                    .sorted(Comparator.comparingInt(Inscricao::getOrdem)).toList()) {
                if (naoAtendidas == 0) break;
                if (!ativas.contains(alternativa.getDisciplinaId()) || confirmadasDoAluno.contains(alternativa.getDisciplinaId())) continue;
                Disciplina disciplina = oferta.stream().filter(d -> d.getId().equals(alternativa.getDisciplinaId())).findFirst().orElseThrow();
                int usadas = vagasUsadas.getOrDefault(disciplina.getId(), 0);
                if (usadas >= disciplina.getCapacidade()) continue;
                alternativa.setStatus(StatusInscricao.CONFIRMADA);
                vagasUsadas.put(disciplina.getId(), usadas + 1);
                confirmadasDoAluno.add(alternativa.getDisciplinaId());
                naoAtendidas--;
            }
        }
        int confirmadas = (int) pendentes.stream().filter(i -> i.getStatus() == StatusInscricao.CONFIRMADA).count();
        inscricoes.saveAll(pendentes);
        Map<String, List<String>> confirmadasPorAluno = pendentes.stream().filter(i -> i.getStatus() == StatusInscricao.CONFIRMADA)
                .collect(Collectors.groupingBy(Inscricao::getAlunoId,
                        Collectors.mapping(Inscricao::getDisciplinaId, Collectors.toList())));
        confirmadasPorAluno.forEach((alunoId, disciplinasConfirmadas) -> cobranca.notificar(semestre, alunoId, disciplinasConfirmadas));
        periodo.setStatus(StatusPeriodo.ENCERRADO);
        periodos.save(periodo);
        return Map.of("semestre", semestre, "disciplinasCanceladas", canceladas,
                "inscricoesConfirmadas", confirmadas, "alunosNotificados", confirmadasPorAluno.size());
    }

    /** Registra os avisos de uma turma já encerrada, incluindo períodos fechados antes da persistência existir. */
    public int sincronizarCobrancas(String semestre) {
        PeriodoMatricula periodo = periodos.findBySemestre(semestre)
                .orElseThrow(() -> new ErroDeDominio(HttpStatus.NOT_FOUND, "Período não encontrado."));
        if (periodo.getStatus() != StatusPeriodo.ENCERRADO)
            throw new ErroDeDominio(HttpStatus.CONFLICT, "As cobranças só podem ser sincronizadas após o encerramento das matrículas.");
        Map<String, List<String>> confirmadasPorAluno = inscricoes.findBySemestreAndStatus(semestre, StatusInscricao.CONFIRMADA)
                .stream().collect(Collectors.groupingBy(Inscricao::getAlunoId,
                        Collectors.mapping(Inscricao::getDisciplinaId, Collectors.collectingAndThen(Collectors.toSet(), ArrayList::new))));
        confirmadasPorAluno.forEach((alunoId, disciplinasConfirmadas) -> cobranca.notificar(semestre, alunoId, disciplinasConfirmadas));
        return confirmadasPorAluno.size();
    }
}
