package br.edu.universidademonstros.matriculas.repositorio;
import br.edu.universidademonstros.matriculas.dominio.Curso;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.Optional;
public interface CursoRepository extends MongoRepository<Curso, String> {
    Optional<Curso> findByNomeIgnoreCase(String nome);
}
