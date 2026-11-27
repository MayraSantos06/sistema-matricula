package br.edu.universidademonstros.matriculas.repositorio;
import br.edu.universidademonstros.matriculas.dominio.Inscricao;
import br.edu.universidademonstros.matriculas.dominio.StatusInscricao;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;
public interface InscricaoRepository extends MongoRepository<Inscricao, String> {
    List<Inscricao> findByAlunoIdAndSemestreOrderByOrdem(String alunoId, String semestre);
    List<Inscricao> findByDisciplinaIdAndStatus(String disciplinaId, StatusInscricao status);
    List<Inscricao> findBySemestreAndStatus(String semestre, StatusInscricao status);
    long countByDisciplinaIdAndStatus(String disciplinaId, StatusInscricao status);
    long countByDisciplinaIdAndSemestre(String disciplinaId, String semestre);
    long countByDisciplinaIdAndSemestreAndStatusAndAlunoIdNot(String disciplinaId, String semestre, StatusInscricao status, String alunoId);
    void deleteByAlunoIdAndSemestre(String alunoId, String semestre);
}
