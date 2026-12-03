package br.edu.universidademonstros.matriculas.dominio;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.Instant;
import java.util.List;

@Document("notificacoes_cobranca")
@CompoundIndex(name = "cobranca_semestre_aluno", def = "{'semestre': 1, 'alunoId': 1}", unique = true)
public class NotificacaoCobranca {
    @Id private String id;
    private String semestre;
    private String alunoId;
    private List<String> disciplinasIds;
    private Instant enviadaEm;

    protected NotificacaoCobranca() { }

    public NotificacaoCobranca(String semestre, String alunoId, List<String> disciplinasIds, Instant enviadaEm) {
        this.semestre = semestre;
        this.alunoId = alunoId;
        atualizar(disciplinasIds, enviadaEm);
    }

    public void atualizar(List<String> disciplinasIds, Instant enviadaEm) {
        this.disciplinasIds = List.copyOf(disciplinasIds);
        this.enviadaEm = enviadaEm;
    }

    public String getId() { return id; }
    public String getSemestre() { return semestre; }
    public String getAlunoId() { return alunoId; }
    public List<String> getDisciplinasIds() { return disciplinasIds; }
    public Instant getEnviadaEm() { return enviadaEm; }
}
