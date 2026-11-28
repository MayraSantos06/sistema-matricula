package br.edu.universidademonstros.matriculas.api;
import br.edu.universidademonstros.matriculas.dominio.PeriodoMatricula;
import br.edu.universidademonstros.matriculas.repositorio.PeriodoMatriculaRepository;
import br.edu.universidademonstros.matriculas.dominio.StatusPeriodo;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
@RestController
@RequestMapping("/api/periodos")
public class PeriodoController {
    private final PeriodoMatriculaRepository periodos;
    public PeriodoController(PeriodoMatriculaRepository periodos) { this.periodos = periodos; }
    @GetMapping("/atual") public PeriodoMatricula atual() {
        return periodos.findFirstByStatusOrderByInicioDesc(StatusPeriodo.ABERTO)
                .filter(periodo -> periodo.estaAbertoEm(java.time.Instant.now()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Não há período aberto."));
    }
}
