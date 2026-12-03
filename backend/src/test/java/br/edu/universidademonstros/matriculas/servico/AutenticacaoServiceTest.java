package br.edu.universidademonstros.matriculas.servico;

import br.edu.universidademonstros.matriculas.api.dto.LoginRequisicao;
import br.edu.universidademonstros.matriculas.dominio.Papel;
import br.edu.universidademonstros.matriculas.dominio.Usuario;
import br.edu.universidademonstros.matriculas.repositorio.UsuarioRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AutenticacaoServiceTest {
    @Mock private UsuarioRepository usuarios;
    @Mock private PasswordEncoder codificador;
    @Mock private JwtEncoder jwtEncoder;

    @Test
    void autenticaUsuarioEDevolveTokenEPerfil() {
        Usuario usuario = mock(Usuario.class);
        when(usuario.getId()).thenReturn("usuario-1");
        when(usuario.getNome()).thenReturn("Mike Wazowski");
        when(usuario.getEmail()).thenReturn("mike@monstros.edu");
        when(usuario.getPapel()).thenReturn(Papel.ALUNO);
        when(usuarios.findByEmailIgnoreCase("mike@monstros.edu")).thenReturn(Optional.of(usuario));
        when(codificador.matches("senha-correta", "hash-salvo")).thenReturn(true);
        when(usuario.getSenhaHash()).thenReturn("hash-salvo");
        when(jwtEncoder.encode(any())).thenReturn(Jwt.withTokenValue("token-de-teste")
                .header("alg", "HS256").subject("usuario-1").build());
        var servico = new AutenticacaoService(usuarios, codificador, jwtEncoder);

        var resposta = servico.entrar(new LoginRequisicao("mike@monstros.edu", "senha-correta"));

        assertEquals("token-de-teste", resposta.token());
        assertEquals("Mike Wazowski", resposta.nome());
        assertEquals("mike@monstros.edu", resposta.email());
        assertEquals("ALUNO", resposta.papel());
        assertEquals("usuario-1", resposta.usuarioId());
    }

    @Test
    void rejeitaSenhaIncorretaComErroDeAutenticacao() {
        Usuario usuario = mock(Usuario.class);
        when(usuario.getSenhaHash()).thenReturn("hash-salvo");
        when(usuarios.findByEmailIgnoreCase("mike@monstros.edu")).thenReturn(Optional.of(usuario));
        when(codificador.matches("senha-errada", "hash-salvo")).thenReturn(false);
        var servico = new AutenticacaoService(usuarios, codificador, jwtEncoder);

        ErroDeDominio erro = assertThrows(ErroDeDominio.class,
                () -> servico.entrar(new LoginRequisicao("mike@monstros.edu", "senha-errada")));

        assertEquals(HttpStatus.UNAUTHORIZED, erro.getStatus());
        verifyNoInteractions(jwtEncoder);
    }

    @Test
    void rejeitaEmailNaoCadastradoSemGerarToken() {
        when(usuarios.findByEmailIgnoreCase("desconhecido@monstros.edu")).thenReturn(Optional.empty());
        var servico = new AutenticacaoService(usuarios, codificador, jwtEncoder);

        ErroDeDominio erro = assertThrows(ErroDeDominio.class,
                () -> servico.entrar(new LoginRequisicao("desconhecido@monstros.edu", "qualquer")));

        assertEquals(HttpStatus.UNAUTHORIZED, erro.getStatus());
        verifyNoInteractions(codificador, jwtEncoder);
    }
}
