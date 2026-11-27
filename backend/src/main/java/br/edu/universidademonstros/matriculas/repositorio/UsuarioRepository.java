package br.edu.universidademonstros.matriculas.repositorio;
import br.edu.universidademonstros.matriculas.dominio.Usuario;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.Optional;
public interface UsuarioRepository extends MongoRepository<Usuario, String> {
    Optional<Usuario> findByEmailIgnoreCase(String email);
}
