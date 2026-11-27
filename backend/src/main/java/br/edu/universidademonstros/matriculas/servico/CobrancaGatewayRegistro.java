package br.edu.universidademonstros.matriculas.servico;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;
import java.util.List;

@Component
public class CobrancaGatewayRegistro implements CobrancaGateway {
    private static final Logger log = LoggerFactory.getLogger(CobrancaGatewayRegistro.class);
    @Override public void notificar(String semestre, String alunoId, List<String> disciplinasConfirmadas) {
        log.info("Notificação de cobrança preparada: semestre={}, aluno={}, disciplinas={}", semestre, alunoId, disciplinasConfirmadas);
    }
}
