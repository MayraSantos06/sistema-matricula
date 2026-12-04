package br.edu.universidademonstros.matriculas.api;

import br.edu.universidademonstros.matriculas.api.dto.OpcoesMatriculaRequisicao;
import br.edu.universidademonstros.matriculas.dominio.Inscricao;
import br.edu.universidademonstros.matriculas.servico.MatriculaService;
import br.edu.universidademonstros.matriculas.servico.ResumoFinanceiroService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/matriculas")
@PreAuthorize("hasRole('ALUNO')")
public class MatriculaController {
    private final MatriculaService matriculas;
    private final ResumoFinanceiroService financeiro;
    public MatriculaController(MatriculaService matriculas, ResumoFinanceiroService financeiro) {
        this.matriculas = matriculas; this.financeiro = financeiro;
    }
    @GetMapping("/minhas") public List<Inscricao> minhas(@AuthenticationPrincipal Jwt jwt, @RequestParam String semestre) {
        return matriculas.minhas(jwt.getSubject(), semestre);
    }
    @PutMapping("/minhas") public List<Inscricao> salvar(@AuthenticationPrincipal Jwt jwt, @RequestParam String semestre,
            @Valid @RequestBody OpcoesMatriculaRequisicao opcoes) {
        return matriculas.substituir(jwt.getSubject(), semestre, opcoes);
    }
    @DeleteMapping("/minhas") public Map<String, String> cancelar(@AuthenticationPrincipal Jwt jwt, @RequestParam String semestre) {
        matriculas.cancelar(jwt.getSubject(), semestre);
        return Map.of("mensagem", "Suas opções foram canceladas.");
    }
    @GetMapping("/minhas/resumo-financeiro")
    public ResumoFinanceiroService.ResumoAluno resumoFinanceiro(@AuthenticationPrincipal Jwt jwt, @RequestParam String semestre) {
        return financeiro.consultarAluno(jwt.getSubject(), semestre);
    }
}
