package br.edu.universidademonstros.matriculas.servico;

import br.edu.universidademonstros.matriculas.dominio.NotificacaoCobranca;
import br.edu.universidademonstros.matriculas.repositorio.NotificacaoCobrancaRepository;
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

    public CobrancaGatewayMongo(NotificacaoCobrancaRepository notificacoes) {
        this.notificacoes = notificacoes;
    }

    @Override
    public void notificar(String semestre, String alunoId, List<String> disciplinasConfirmadas) {
        Instant agora = Instant.now();
        NotificacaoCobranca notificacao = notificacoes.findBySemestreAndAlunoId(semestre, alunoId)
                .orElseGet(() -> new NotificacaoCobranca(semestre, alunoId, disciplinasConfirmadas, agora));
        notificacao.atualizar(disciplinasConfirmadas, agora);
        notificacoes.save(notificacao);
        log.info("Notificação de cobrança registrada: semestre={}, aluno={}, disciplinas={}", semestre, alunoId, disciplinasConfirmadas.size());
    }
}
