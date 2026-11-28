package br.edu.universidademonstros.matriculas.dominio;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.Instant;

@Document("periodos_matricula")
public class PeriodoMatricula {
    @Id private String id;
    private String semestre;
    private Instant inicio;
    private Instant fim;
    private StatusPeriodo status;
    protected PeriodoMatricula() { }
    public PeriodoMatricula(String semestre, Instant inicio, Instant fim, StatusPeriodo status) {
        this.semestre = semestre; this.inicio = inicio; this.fim = fim; this.status = status;
    }
    public String getId() { return id; }
    public String getSemestre() { return semestre; }
    public Instant getInicio() { return inicio; }
    public Instant getFim() { return fim; }
    public StatusPeriodo getStatus() { return status; }
    public void setInicio(Instant inicio) { this.inicio = inicio; }
    public void setFim(Instant fim) { this.fim = fim; }
    public void setStatus(StatusPeriodo status) { this.status = status; }
    public boolean estaAbertoEm(Instant instante) {
        return status == StatusPeriodo.ABERTO && inicio != null && fim != null
                && !instante.isBefore(inicio) && !instante.isAfter(fim);
    }
}
