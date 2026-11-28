package br.edu.universidademonstros.matriculas.servico;

import br.edu.universidademonstros.matriculas.api.dto.OpcoesMatriculaRequisicao;
import br.edu.universidademonstros.matriculas.dominio.*;
import br.edu.universidademonstros.matriculas.repositorio.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import java.time.Instant;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
public class MatriculaService {
    private final InscricaoRepository inscricoes;
    private final DisciplinaRepository disciplinas;
    private final PeriodoMatriculaRepository periodos;
    public MatriculaService(InscricaoRepository inscricoes, DisciplinaRepository disciplinas, PeriodoMatriculaRepository periodos) {
        this.inscricoes = inscricoes; this.disciplinas = disciplinas; this.periodos = periodos;
    }

    public List<Inscricao> minhas(String alunoId, String semestre) {
        return inscricoes.findByAlunoIdAndSemestreOrderByOrdem(alunoId, semestre);
    }

    public List<Inscricao> substituir(String alunoId, String semestre, OpcoesMatriculaRequisicao opcoes) {
        exigirPeriodoAberto(semestre);
        if (opcoes.primeirasOpcoes().size() != 4) throw new ErroDeDominio(HttpStatus.BAD_REQUEST, "Selecione exatamente quatro primeiras opções.");
        if (opcoes.alternativas().size() > 2) throw new ErroDeDominio(HttpStatus.BAD_REQUEST, "Selecione no máximo duas alternativas.");
        List<String> todas = new ArrayList<>(opcoes.primeirasOpcoes());
        todas.addAll(opcoes.alternativas());
        if (new HashSet<>(todas).size() != todas.size()) throw new ErroDeDominio(HttpStatus.BAD_REQUEST, "Não repita disciplinas nas opções.");
        List<Disciplina> encontradas = disciplinas.findAllById(todas);
        if (encontradas.size() != todas.size() || encontradas.stream().anyMatch(d -> !d.getSemestre().equals(semestre) || !d.isAtiva()))
            throw new ErroDeDominio(HttpStatus.BAD_REQUEST, "Uma ou mais disciplinas não pertencem ao semestre ativo.");
        for (Disciplina disciplina : encontradas) {
            long inscritos = inscricoes.countByDisciplinaIdAndSemestreAndStatusAndAlunoIdNot(
                    disciplina.getId(), semestre, StatusInscricao.PENDENTE, alunoId);
            if (inscritos >= disciplina.getCapacidade())
                throw new ErroDeDominio(HttpStatus.CONFLICT, "A disciplina " + disciplina.getCodigo() + " atingiu o limite de 60 inscrições.");
        }

        inscricoes.deleteByAlunoIdAndSemestre(alunoId, semestre);
        List<Inscricao> novas = new ArrayList<>();
        for (int i = 0; i < opcoes.primeirasOpcoes().size(); i++)
            novas.add(new Inscricao(alunoId, opcoes.primeirasOpcoes().get(i), semestre, i + 1, TipoOpcao.PRIMEIRA_OPCAO));
        for (int i = 0; i < opcoes.alternativas().size(); i++)
            novas.add(new Inscricao(alunoId, opcoes.alternativas().get(i), semestre, i + 5, TipoOpcao.ALTERNATIVA));
        return inscricoes.saveAll(novas);
    }

    public void cancelar(String alunoId, String semestre) {
        exigirPeriodoAberto(semestre);
        inscricoes.deleteByAlunoIdAndSemestre(alunoId, semestre);
    }

    public void exigirPeriodoAberto(String semestre) {
        PeriodoMatricula periodo = periodos.findBySemestre(semestre)
                .orElseThrow(() -> new ErroDeDominio(HttpStatus.CONFLICT, "Não existe período para este semestre."));
        if (periodo.getStatus() != StatusPeriodo.ABERTO)
            throw new ErroDeDominio(HttpStatus.CONFLICT, "O período de matrícula está fechado.");
        Instant agora = Instant.now();
        if (agora.isBefore(periodo.getInicio()))
            throw new ErroDeDominio(HttpStatus.CONFLICT, "O período de matrícula ainda não começou.");
        if (agora.isAfter(periodo.getFim()))
            throw new ErroDeDominio(HttpStatus.CONFLICT, "O prazo de matrícula terminou.");
    }
}
