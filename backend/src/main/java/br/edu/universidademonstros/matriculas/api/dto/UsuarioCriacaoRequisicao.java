package br.edu.universidademonstros.matriculas.api.dto;
import br.edu.universidademonstros.matriculas.dominio.Papel;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
public record UsuarioCriacaoRequisicao(@NotBlank String nome, @Email @NotBlank String email,
        @NotBlank String senha, @NotNull Papel papel, String identificadorAcademico, String cursoId) { }
