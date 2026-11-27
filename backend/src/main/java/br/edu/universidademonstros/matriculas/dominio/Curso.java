package br.edu.universidademonstros.matriculas.dominio;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.util.List;
import java.util.ArrayList;

@Document("cursos")
public class Curso {
    @Id private String id;
    private String nome;
    private int creditos;
    private List<String> disciplinasIds = new ArrayList<>();
    protected Curso() { }
    public Curso(String nome, int creditos, List<String> disciplinasIds) { this.nome = nome; this.creditos = creditos; this.disciplinasIds = disciplinasIds; }
    public String getId() { return id; }
    public String getNome() { return nome; }
    public int getCreditos() { return creditos; }
    public List<String> getDisciplinasIds() { return disciplinasIds; }
    public void adicionarDisciplina(String disciplinaId) {
        if (disciplinasIds == null) disciplinasIds = new ArrayList<>();
        if (!disciplinasIds.contains(disciplinaId)) disciplinasIds.add(disciplinaId);
    }
}
