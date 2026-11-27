package br.edu.universidademonstros.matriculas.repositorio;
import br.edu.universidademonstros.matriculas.dominio.Disciplina;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;
public interface DisciplinaRepository extends MongoRepository<Disciplina, String> {
    List<Disciplina> findBySemestreAndAtivaTrue(String semestre);
    List<Disciplina> findByProfessorId(String professorId);
}
