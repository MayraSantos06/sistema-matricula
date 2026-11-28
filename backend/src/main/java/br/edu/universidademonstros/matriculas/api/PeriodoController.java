package br.edu.universidademonstros.matriculas.api;
import br.edu.universidademonstros.matriculas.dominio.PeriodoMatricula;
import br.edu.universidademonstros.matriculas.repositorio.PeriodoMatriculaRepository;
import br.edu.universidademonstros.matriculas.dominio.StatusPeriodo;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
@RestController
@RequestMapping("/api/periodos")
public class PeriodoController {
    private final PeriodoMatriculaRepository periodos;
    public PeriodoController(PeriodoMatriculaRepository periodos) { this.periodos = periodos; }
    @GetMapping("/atual") public ResponseEntity<PeriodoMatricula> atual() {
        return periodos.findFirstByStatusOrderByInicioDesc(StatusPeriodo.ABERTO)
                .filter(periodo -> periodo.estaAbertoEm(java.time.Instant.now()))
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.noContent().build());
    }
}
