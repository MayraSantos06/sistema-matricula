package br.edu.universidademonstros.matriculas.configuracao;

import br.edu.universidademonstros.matriculas.dominio.*;
import br.edu.universidademonstros.matriculas.repositorio.*;
import br.edu.universidademonstros.matriculas.servico.PrecificacaoService;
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
            PeriodoMatriculaRepository periodos, InscricaoRepository inscricoes, PasswordEncoder codificador,
            PrecificacaoService precificacao) {
        return args -> {
            if (!habilitado) return;
            usuarios.findByEmailIgnoreCase("secretaria@monstros.edu").orElseGet(() -> usuarios.save(
                    new Usuario("Roz", "secretaria@monstros.edu", codificador.encode("roz2026"), Papel.SECRETARIA, "SEC-001", null)));
            Usuario professor = usuarios.findByEmailIgnoreCase("sulley@monstros.edu").orElseGet(() -> usuarios.save(
                    new Usuario("Sulley", "sulley@monstros.edu", codificador.encode("sulley2026"), Papel.PROFESSOR, "PROF-001", null)));
            Curso curso = cursos.findByNomeIgnoreCase("Engenharia de Sustos")
                    .orElseGet(() -> cursos.save(new Curso("Engenharia de Sustos", 120, List.of())));
            Usuario mike = usuarios.findByEmailIgnoreCase("mike@monstros.edu").orElseGet(() -> usuarios.save(
                    new Usuario("Mike Wazowski", "mike@monstros.edu", codificador.encode("mike2026"), Papel.ALUNO, "ALU-2026-001", curso.getId())));
            Usuario boo = usuarios.findByEmailIgnoreCase("boo@monstros.edu").orElseGet(() -> usuarios.save(
                    new Usuario("Boo", "boo@monstros.edu", codificador.encode("boo2026"), Papel.ALUNO, "ALU-2026-002", curso.getId())));
            Usuario celia = usuarios.findByEmailIgnoreCase("celia@monstros.edu").orElseGet(() -> usuarios.save(
                    new Usuario("Celia", "celia@monstros.edu", codificador.encode("celia2026"), Papel.ALUNO, "ALU-2026-003", curso.getId())));
            Usuario randall = usuarios.findByEmailIgnoreCase("randall@monstros.edu").orElseGet(() -> usuarios.save(
                    new Usuario("Randall Boggs", "randall@monstros.edu", codificador.encode("randall2026"), Papel.ALUNO, "ALU-2026-004", curso.getId())));
            Usuario george = usuarios.findByEmailIgnoreCase("george@monstros.edu").orElseGet(() -> usuarios.save(
                    new Usuario("George Sanderson", "george@monstros.edu", codificador.encode("george2026"), Papel.ALUNO, "ALU-2026-005", curso.getId())));
            Usuario fungus = usuarios.findByEmailIgnoreCase("fungus@monstros.edu").orElseGet(() -> usuarios.save(
                    new Usuario("Fungus", "fungus@monstros.edu", codificador.encode("fungus2026"), Papel.ALUNO, "ALU-2026-006", curso.getId())));
            List<Disciplina> oferta = List.of(
                    new Disciplina("2026.2", "MON101", "Técnicas de Sustos", "Fundamentos de performance e presença de palco.", 4, professor.getId(), curso.getId(), List.of("SEGUNDA"), "08:00", "09:40"),
                    new Disciplina("2026.2", "MON102", "Portas e Dimensões", "Prática de acesso seguro ao mundo humano.", 4, professor.getId(), curso.getId(), List.of("TERCA"), "08:00", "09:40"),
                    new Disciplina("2026.2", "MON103", "Engenharia do Grito", "Medição e projeto de sistemas de susto.", 3, professor.getId(), curso.getId(), List.of("QUARTA"), "08:00", "09:40"),
                    new Disciplina("2026.2", "MON104", "Ética no Mundo Humano", "Comunicação responsável entre espécies.", 3, professor.getId(), curso.getId(), List.of("QUINTA"), "08:00", "09:40"),
                    new Disciplina("2026.2", "MON105", "Energia e Risadas", "Novas fontes de energia para a cidade.", 4, professor.getId(), curso.getId(), List.of("SEGUNDA"), "10:00", "11:40"),
                    new Disciplina("2026.2", "MON106", "Criaturas e Cultura", "História e convivência no campus.", 2, professor.getId(), curso.getId(), List.of("TERCA"), "10:00", "11:40"));
            List<Disciplina> disciplinasSalvas = new java.util.ArrayList<>();
            for (Disciplina exemplo : oferta) {
                Disciplina salva = disciplinas.findByCodigoAndSemestre(exemplo.getCodigo(), exemplo.getSemestre())
                        .orElseGet(() -> disciplinas.save(exemplo));
                if (salva.getDiasSemana().isEmpty() || salva.getHorarioInicio() == null || salva.getHorarioFim() == null || salva.getValor() == null) {
                    salva.setDiasSemana(exemplo.getDiasSemana());
                    salva.setHorarioInicio(exemplo.getHorarioInicio());
                    salva.setHorarioFim(exemplo.getHorarioFim());
                    if (salva.getValor() == null) salva.setValor(precificacao.calcularValorPadrao(salva.getCreditos()));
                    salva = disciplinas.save(salva);
                }
                curso.adicionarDisciplina(salva.getId());
                disciplinasSalvas.add(salva);
            }
            List<String> diasPadrao = List.of("SEGUNDA", "TERCA", "QUARTA", "QUINTA", "SEXTA");
            List<String[]> faixasPadrao = List.of(
                    new String[]{"08:00", "09:40"}, new String[]{"10:00", "11:40"},
                    new String[]{"13:00", "14:40"}, new String[]{"15:00", "16:40"});
            List<Disciplina> ofertaDoSemestre = disciplinas.findBySemestre("2026.2");
            for (int i = 0; i < ofertaDoSemestre.size(); i++) {
                Disciplina disciplina = ofertaDoSemestre.get(i);
                if (disciplina.getDiasSemana().isEmpty() || disciplina.getHorarioInicio() == null || disciplina.getHorarioFim() == null) {
                    disciplina.setDiasSemana(List.of(diasPadrao.get(i % diasPadrao.size())));
                    String[] faixa = faixasPadrao.get((i / diasPadrao.size()) % faixasPadrao.size());
                    disciplina.setHorarioInicio(faixa[0]);
                    disciplina.setHorarioFim(faixa[1]);
                    disciplinas.save(disciplina);
                }
            }
            cursos.save(curso);
            List<Usuario> alunosDemo = List.of(mike, boo, celia, randall, george, fungus);
            List<List<Integer>> escolhasDemo = List.of(
                    List.of(0, 1, 2, 3), List.of(0, 1, 2, 3),
                    List.of(0, 1, 2, 3), List.of(0, 1, 4, 5),
                    List.of(2, 3, 4, 5), List.of(0, 1, 4, 5));
            for (int alunoIndex = 0; alunoIndex < alunosDemo.size(); alunoIndex++) {
                Usuario alunoDemo = alunosDemo.get(alunoIndex);
                if (inscricoes.findByAlunoIdAndSemestreOrderByOrdem(alunoDemo.getId(), "2026.2").isEmpty()) {
                    List<Inscricao> opcoesIniciais = new java.util.ArrayList<>();
                    for (int i = 0; i < escolhasDemo.get(alunoIndex).size(); i++) {
                        int disciplinaIndex = escolhasDemo.get(alunoIndex).get(i);
                        if (disciplinaIndex < disciplinasSalvas.size())
                            opcoesIniciais.add(new Inscricao(alunoDemo.getId(), disciplinasSalvas.get(disciplinaIndex).getId(), "2026.2", i + 1, TipoOpcao.PRIMEIRA_OPCAO));
                    }
                    inscricoes.saveAll(opcoesIniciais);
                }
            }
            Instant agora = Instant.now();
            if (periodos.findBySemestre("2026.2").isEmpty())
                periodos.save(new PeriodoMatricula("2026.2", agora.minus(30, ChronoUnit.DAYS), agora.plus(30, ChronoUnit.DAYS), StatusPeriodo.ABERTO));
        };
    }
}
