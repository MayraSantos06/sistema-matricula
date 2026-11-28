package br.edu.universidademonstros.matriculas.configuracao;

import br.edu.universidademonstros.matriculas.dominio.*;
import br.edu.universidademonstros.matriculas.repositorio.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Configuration
public class DadosDemonstracao {
    @Bean CommandLineRunner carregarDadosDemo(@Value("${app.seed.demo:false}") boolean habilitado,
            UsuarioRepository usuarios, DisciplinaRepository disciplinas, CursoRepository cursos,
            PeriodoMatriculaRepository periodos, PasswordEncoder codificador) {
        return args -> {
            if (!habilitado) return;
            usuarios.findByEmailIgnoreCase("secretaria@monstros.edu").orElseGet(() -> usuarios.save(
                    new Usuario("Roz", "secretaria@monstros.edu", codificador.encode("roz2026"), Papel.SECRETARIA, "SEC-001", null)));
            Usuario professor = usuarios.findByEmailIgnoreCase("sulley@monstros.edu").orElseGet(() -> usuarios.save(
                    new Usuario("Sulley", "sulley@monstros.edu", codificador.encode("sulley2026"), Papel.PROFESSOR, "PROF-001", null)));
            Curso curso = cursos.findByNomeIgnoreCase("Engenharia de Sustos")
                    .orElseGet(() -> cursos.save(new Curso("Engenharia de Sustos", 120, List.of())));
            usuarios.findByEmailIgnoreCase("mike@monstros.edu").orElseGet(() -> usuarios.save(
                    new Usuario("Mike Wazowski", "mike@monstros.edu", codificador.encode("mike2026"), Papel.ALUNO, "ALU-2026-001", curso.getId())));
            List<Disciplina> oferta = List.of(
                    new Disciplina("2026.2", "MON101", "Técnicas de Sustos", "Fundamentos de performance e presença de palco.", 4, professor.getId(), curso.getId()),
                    new Disciplina("2026.2", "MON102", "Portas e Dimensões", "Prática de acesso seguro ao mundo humano.", 4, professor.getId(), curso.getId()),
                    new Disciplina("2026.2", "MON103", "Engenharia do Grito", "Medição e projeto de sistemas de susto.", 3, professor.getId(), curso.getId()),
                    new Disciplina("2026.2", "MON104", "Ética no Mundo Humano", "Comunicação responsável entre espécies.", 3, professor.getId(), curso.getId()),
                    new Disciplina("2026.2", "MON105", "Energia e Risadas", "Novas fontes de energia para a cidade.", 4, professor.getId(), curso.getId()),
                    new Disciplina("2026.2", "MON106", "Criaturas e Cultura", "História e convivência no campus.", 2, professor.getId(), curso.getId()));
            for (Disciplina exemplo : oferta) {
                Disciplina salva = disciplinas.findByCodigoAndSemestre(exemplo.getCodigo(), exemplo.getSemestre())
                        .orElseGet(() -> disciplinas.save(exemplo));
                curso.adicionarDisciplina(salva.getId());
            }
            cursos.save(curso);
            Instant agora = Instant.now();
            if (periodos.findBySemestre("2026.2").isEmpty())
                periodos.save(new PeriodoMatricula("2026.2", agora.minus(30, ChronoUnit.DAYS), agora.plus(30, ChronoUnit.DAYS), StatusPeriodo.ABERTO));
        };
    }
}
