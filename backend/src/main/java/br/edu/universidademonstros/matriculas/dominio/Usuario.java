package br.edu.universidademonstros.matriculas.dominio;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

@Document("usuarios")
public class Usuario {
    @Id private String id;
    private String nome;
    @Indexed(unique = true) private String email;
    private String senhaHash;
    private Papel papel;
    private String identificadorAcademico;
    private String cursoId;
    protected Usuario() { }
    public Usuario(String nome, String email, String senhaHash, Papel papel, String identificadorAcademico, String cursoId) {
        this.nome = nome; this.email = email.toLowerCase(); this.senhaHash = senhaHash; this.papel = papel;
        this.identificadorAcademico = identificadorAcademico; this.cursoId = cursoId;
    }
    public String getId() { return id; }
    public String getNome() { return nome; }
    public String getEmail() { return email; }
    public String getSenhaHash() { return senhaHash; }
    public Papel getPapel() { return papel; }
    public String getIdentificadorAcademico() { return identificadorAcademico; }
    public String getCursoId() { return cursoId; }
}
