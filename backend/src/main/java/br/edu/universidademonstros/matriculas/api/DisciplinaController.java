package br.edu.universidademonstros.matriculas.api;

import br.edu.universidademonstros.matriculas.api.dto.DisciplinaResposta;
import br.edu.universidademonstros.matriculas.dominio.Disciplina;
import br.edu.universidademonstros.matriculas.repositorio.DisciplinaRepository;
import br.edu.universidademonstros.matriculas.repositorio.InscricaoRepository;
import br.edu.universidademonstros.matriculas.dominio.StatusInscricao;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/disciplinas")
public class DisciplinaController {
    private final DisciplinaRepository disciplinas;
    private final InscricaoRepository inscricoes;
    public DisciplinaController(DisciplinaRepository disciplinas, InscricaoRepository inscricoes) {
        this.disciplinas = disciplinas; this.inscricoes = inscricoes;
    }
    @GetMapping public List<DisciplinaResposta> listar(@RequestParam String semestre) {
        return disciplinas.findBySemestreAndAtivaTrue(semestre).stream()
                .map(d -> DisciplinaResposta.de(d, inscricoes.countByDisciplinaIdAndStatus(d.getId(), StatusInscricao.PENDENTE)
                        + inscricoes.countByDisciplinaIdAndStatus(d.getId(), StatusInscricao.CONFIRMADA)))
                .toList();
    }
}
