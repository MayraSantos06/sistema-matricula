package br.edu.universidademonstros.matriculas.dominio;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.Instant;

@Document("inscricoes")
@CompoundIndex(name = "aluno_semestre_disciplina", def = "{'alunoId': 1, 'semestre': 1, 'disciplinaId': 1}", unique = true)
public class Inscricao {
    @Id private String id;
    private String alunoId;
    private String disciplinaId;
    private String semestre;
    private int ordem;
    private TipoOpcao tipo;
    private StatusInscricao status;
    private Instant criadaEm;
    protected Inscricao() { }
    public Inscricao(String alunoId, String disciplinaId, String semestre, int ordem, TipoOpcao tipo) {
        this.alunoId = alunoId; this.disciplinaId = disciplinaId; this.semestre = semestre;
        this.ordem = ordem; this.tipo = tipo; this.status = StatusInscricao.PENDENTE; this.criadaEm = Instant.now();
    }
    public String getId() { return id; }
    public String getAlunoId() { return alunoId; }
    public String getDisciplinaId() { return disciplinaId; }
    public String getSemestre() { return semestre; }
    public int getOrdem() { return ordem; }
    public TipoOpcao getTipo() { return tipo; }
    public StatusInscricao getStatus() { return status; }
    public Instant getCriadaEm() { return criadaEm; }
    public void setStatus(StatusInscricao status) { this.status = status; }
}
