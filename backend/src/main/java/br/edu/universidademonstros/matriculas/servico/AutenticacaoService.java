package br.edu.universidademonstros.matriculas.servico;

import br.edu.universidademonstros.matriculas.api.dto.LoginRequisicao;
import br.edu.universidademonstros.matriculas.api.dto.LoginResposta;
import br.edu.universidademonstros.matriculas.dominio.Usuario;
import br.edu.universidademonstros.matriculas.repositorio.UsuarioRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Service;
import java.time.Instant;

@Service
public class AutenticacaoService {
    private final UsuarioRepository usuarios;
    private final PasswordEncoder codificador;
    private final JwtEncoder jwtEncoder;
    public AutenticacaoService(UsuarioRepository usuarios, PasswordEncoder codificador, JwtEncoder jwtEncoder) {
        this.usuarios = usuarios; this.codificador = codificador; this.jwtEncoder = jwtEncoder;
    }
    public LoginResposta entrar(LoginRequisicao requisicao) {
        Usuario usuario = usuarios.findByEmailIgnoreCase(requisicao.email())
                .filter(u -> codificador.matches(requisicao.senha(), u.getSenhaHash()))
                .orElseThrow(() -> new ErroDeDominio(HttpStatus.UNAUTHORIZED, "E-mail ou senha inválidos."));
        Instant agora = Instant.now();
        JwtClaimsSet claims = JwtClaimsSet.builder().issuer("universidade-monstros").issuedAt(agora)
                .expiresAt(agora.plusSeconds(60 * 60 * 8)).subject(usuario.getId())
                .claim("authorities", java.util.List.of("ROLE_" + usuario.getPapel().name())).claim("nome", usuario.getNome())
                .claim("email", usuario.getEmail()).build();
        String token = jwtEncoder.encode(JwtEncoderParameters.from(
                org.springframework.security.oauth2.jwt.JwsHeader.with(MacAlgorithm.HS256).build(), claims)).getTokenValue();
        return new LoginResposta(token, usuario.getNome(), usuario.getEmail(), usuario.getPapel().name(), usuario.getId());
    }
}
