package br.edu.universidademonstros.matriculas.repositorio;
import br.edu.universidademonstros.matriculas.dominio.PeriodoMatricula;
import br.edu.universidademonstros.matriculas.dominio.StatusPeriodo;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.Optional;
public interface PeriodoMatriculaRepository extends MongoRepository<PeriodoMatricula, String> {
    Optional<PeriodoMatricula> findFirstByStatusOrderByInicioDesc(StatusPeriodo status);
    Optional<PeriodoMatricula> findBySemestre(String semestre);
}
