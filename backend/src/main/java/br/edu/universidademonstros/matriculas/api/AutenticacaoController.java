package br.edu.universidademonstros.matriculas.api;
import br.edu.universidademonstros.matriculas.api.dto.LoginRequisicao;
import br.edu.universidademonstros.matriculas.api.dto.LoginResposta;
import br.edu.universidademonstros.matriculas.servico.AutenticacaoService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
@RestController
@RequestMapping("/api/auth")
public class AutenticacaoController {
    private final AutenticacaoService autenticacao;
    public AutenticacaoController(AutenticacaoService autenticacao) { this.autenticacao = autenticacao; }
    @PostMapping("/login") public LoginResposta entrar(@Valid @RequestBody LoginRequisicao requisicao) { return autenticacao.entrar(requisicao); }
}
