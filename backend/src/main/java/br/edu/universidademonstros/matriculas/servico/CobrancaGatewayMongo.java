package br.edu.universidademonstros.matriculas.servico;

import br.edu.universidademonstros.matriculas.dominio.NotificacaoCobranca;
import br.edu.universidademonstros.matriculas.repositorio.NotificacaoCobrancaRepository;
import br.edu.universidademonstros.matriculas.repositorio.DisciplinaRepository;
import br.edu.universidademonstros.matriculas.dominio.Disciplina;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import java.time.Instant;
import java.util.List;

/** Adaptador demonstrativo do sistema de cobranças, com registro persistente no MongoDB. */
@Component
public class CobrancaGatewayMongo implements CobrancaGateway {
    private static final Logger log = LoggerFactory.getLogger(CobrancaGatewayMongo.class);
    private final NotificacaoCobrancaRepository notificacoes;
    private final DisciplinaRepository disciplinas;
    private final PrecificacaoService precificacao;

    public CobrancaGatewayMongo(NotificacaoCobrancaRepository notificacoes, DisciplinaRepository disciplinas,
            PrecificacaoService precificacao) {
        this.notificacoes = notificacoes;
        this.disciplinas = disciplinas;
        this.precificacao = precificacao;
    }

    @Override
    public void notificar(String semestre, String alunoId, List<String> disciplinasConfirmadas) {
        Instant agora = Instant.now();
        var valores = disciplinas.findAllById(disciplinasConfirmadas).stream()
                .collect(java.util.stream.Collectors.toMap(Disciplina::getId, precificacao::valorDaDisciplina));
        NotificacaoCobranca notificacao = notificacoes.findBySemestreAndAlunoId(semestre, alunoId)
                .orElseGet(() -> new NotificacaoCobranca(semestre, alunoId, disciplinasConfirmadas, agora));
        notificacao.atualizar(disciplinasConfirmadas, valores, agora);
        notificacoes.save(notificacao);
        log.info("Notificação de cobrança registrada: semestre={}, aluno={}, disciplinas={}", semestre, alunoId, disciplinasConfirmadas.size());
    }
}
