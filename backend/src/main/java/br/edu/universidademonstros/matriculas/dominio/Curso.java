package br.edu.universidademonstros.matriculas.dominio;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.util.List;

@Document("cursos")
public class Curso {
    @Id private String id;
    private String nome;
    private int creditos;
    private List<String> disciplinasIds;
    protected Curso() { }
    public Curso(String nome, int creditos, List<String> disciplinasIds) { this.nome = nome; this.creditos = creditos; this.disciplinasIds = disciplinasIds; }
    public String getId() { return id; }
    public String getNome() { return nome; }
    public int getCreditos() { return creditos; }
    public List<String> getDisciplinasIds() { return disciplinasIds; }
}
