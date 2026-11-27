package br.edu.universidademonstros.matriculas.api;
import br.edu.universidademonstros.matriculas.servico.ErroDeDominio;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import java.util.Map;
@RestControllerAdvice
public class TratamentoErros {
    @ExceptionHandler(ErroDeDominio.class)
    ResponseEntity<Map<String, String>> dominio(ErroDeDominio erro) {
        return ResponseEntity.status(erro.getStatus()).body(Map.of("erro", erro.getMessage()));
    }
    @ExceptionHandler(MethodArgumentNotValidException.class)
    ResponseEntity<Map<String, String>> validacao(MethodArgumentNotValidException erro) {
        return ResponseEntity.badRequest().body(Map.of("erro", "Confira os campos enviados."));
    }
}
