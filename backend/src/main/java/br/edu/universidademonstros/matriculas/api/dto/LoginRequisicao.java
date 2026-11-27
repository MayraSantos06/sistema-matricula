package br.edu.universidademonstros.matriculas.api.dto;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
public record LoginRequisicao(@Email @NotBlank String email, @NotBlank String senha) { }
