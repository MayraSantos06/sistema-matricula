package br.edu.universidademonstros.matriculas.servico;
import org.springframework.http.HttpStatus;
public class ErroDeDominio extends RuntimeException {
    private final HttpStatus status;
    public ErroDeDominio(HttpStatus status, String mensagem) { super(mensagem); this.status = status; }
    public HttpStatus getStatus() { return status; }
}
