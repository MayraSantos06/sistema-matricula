package br.edu.universidademonstros.matriculas.dominio;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

@Document("disciplinas")
public class Disciplina {
    @Id private String id;
    @Indexed private String semestre;
    private String codigo;
    private String nome;
    private String descricao;
    private int creditos;
    private String professorId;
    private String cursoId;
    private int capacidade = 60;
    private boolean ativa = true;
    protected Disciplina() { }
    public Disciplina(String semestre, String codigo, String nome, String descricao, int creditos, String professorId, String cursoId) {
        this.semestre = semestre; this.codigo = codigo; this.nome = nome; this.descricao = descricao;
        this.creditos = creditos; this.professorId = professorId; this.cursoId = cursoId;
    }
    public String getId() { return id; }
    public String getSemestre() { return semestre; }
    public String getCodigo() { return codigo; }
    public String getNome() { return nome; }
    public String getDescricao() { return descricao; }
    public int getCreditos() { return creditos; }
    public String getProfessorId() { return professorId; }
    public void setProfessorId(String professorId) { this.professorId = professorId; }
    public String getCursoId() { return cursoId; }
    public int getCapacidade() { return capacidade; }
    public boolean isAtiva() { return ativa; }
    public void setAtiva(boolean ativa) { this.ativa = ativa; }
}
