package br.edu.universidademonstros.matriculas.dominio;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import java.util.ArrayList;
import java.util.List;
import java.math.BigDecimal;

@Document("disciplinas")
public class Disciplina {
    @Id private String id;
    @Indexed private String semestre;
    private String codigo;
    private String nome;
    private String descricao;
    private int creditos;
    private BigDecimal valor;
    private String professorId;
    private String cursoId;
    private List<String> diasSemana = new ArrayList<>();
    private String horarioInicio;
    private String horarioFim;
    private int capacidade = 60;
    private boolean ativa = true;
    protected Disciplina() { }
    public Disciplina(String semestre, String codigo, String nome, String descricao, int creditos, String professorId, String cursoId) {
        this(semestre, codigo, nome, descricao, creditos, professorId, cursoId, null);
    }
    public Disciplina(String semestre, String codigo, String nome, String descricao, int creditos, String professorId, String cursoId, BigDecimal valor) {
        this.semestre = semestre; this.codigo = codigo; this.nome = nome; this.descricao = descricao;
        this.creditos = creditos; this.professorId = professorId; this.cursoId = cursoId; this.valor = valor;
    }
    public Disciplina(String semestre, String codigo, String nome, String descricao, int creditos, String professorId,
            String cursoId, List<String> diasSemana, String horarioInicio, String horarioFim) {
        this(semestre, codigo, nome, descricao, creditos, professorId, cursoId);
        this.diasSemana = diasSemana == null ? new ArrayList<>() : new ArrayList<>(diasSemana);
        this.horarioInicio = horarioInicio; this.horarioFim = horarioFim;
    }
    public Disciplina(String semestre, String codigo, String nome, String descricao, int creditos, String professorId,
            String cursoId, List<String> diasSemana, String horarioInicio, String horarioFim, BigDecimal valor) {
        this(semestre, codigo, nome, descricao, creditos, professorId, cursoId, diasSemana, horarioInicio, horarioFim);
        this.valor = valor;
    }
    public String getId() { return id; }
    public String getSemestre() { return semestre; }
    public String getCodigo() { return codigo; }
    public String getNome() { return nome; }
    public String getDescricao() { return descricao; }
    public int getCreditos() { return creditos; }
    public BigDecimal getValor() { return valor; }
    public void setValor(BigDecimal valor) { this.valor = valor; }
    public String getProfessorId() { return professorId; }
    public void setProfessorId(String professorId) { this.professorId = professorId; }
    public String getCursoId() { return cursoId; }
    public List<String> getDiasSemana() { return diasSemana == null ? List.of() : diasSemana; }
    public void setDiasSemana(List<String> diasSemana) { this.diasSemana = diasSemana == null ? new ArrayList<>() : new ArrayList<>(diasSemana); }
    public String getHorarioInicio() { return horarioInicio; }
    public void setHorarioInicio(String horarioInicio) { this.horarioInicio = horarioInicio; }
    public String getHorarioFim() { return horarioFim; }
    public void setHorarioFim(String horarioFim) { this.horarioFim = horarioFim; }
    public int getCapacidade() { return capacidade; }
    public boolean isAtiva() { return ativa; }
    public void setAtiva(boolean ativa) { this.ativa = ativa; }
}
