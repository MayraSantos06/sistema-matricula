package br.edu.universidademonstros.matriculas.servico;

import br.edu.universidademonstros.matriculas.dominio.Disciplina;
import br.edu.universidademonstros.matriculas.repositorio.DisciplinaRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import java.util.List;

/** Preenche valores de demonstração nos documentos antigos que ainda não tinham preço. */
@Component
@Order(Ordered.LOWEST_PRECEDENCE)
public class AtualizadorPrecosDisciplinas implements CommandLineRunner {
    private final DisciplinaRepository disciplinas;
    private final PrecificacaoService precificacao;

    public AtualizadorPrecosDisciplinas(DisciplinaRepository disciplinas, PrecificacaoService precificacao) {
        this.disciplinas = disciplinas;
        this.precificacao = precificacao;
    }

    @Override
    public void run(String... args) {
        List<Disciplina> antigas = disciplinas.findAll().stream().filter(d -> d.getValor() == null).toList();
        antigas.forEach(d -> d.setValor(precificacao.calcularValorPadrao(d.getCreditos())));
        if (!antigas.isEmpty()) disciplinas.saveAll(antigas);
    }
}
