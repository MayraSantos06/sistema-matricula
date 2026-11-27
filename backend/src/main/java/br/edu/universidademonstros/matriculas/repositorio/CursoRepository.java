package br.edu.universidademonstros.matriculas.repositorio;
import br.edu.universidademonstros.matriculas.dominio.Curso;
import org.springframework.data.mongodb.repository.MongoRepository;
public interface CursoRepository extends MongoRepository<Curso, String> { }
