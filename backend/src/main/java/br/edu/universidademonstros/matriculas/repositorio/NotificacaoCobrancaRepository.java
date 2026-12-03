package br.edu.universidademonstros.matriculas.repositorio;

import br.edu.universidademonstros.matriculas.dominio.NotificacaoCobranca;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;
import java.util.Optional;

public interface NotificacaoCobrancaRepository extends MongoRepository<NotificacaoCobranca, String> {
    Optional<NotificacaoCobranca> findBySemestreAndAlunoId(String semestre, String alunoId);
    List<NotificacaoCobranca> findBySemestreOrderByEnviadaEmDesc(String semestre);
}
