package br.edu.universidademonstros.matriculas.api.dto;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
public record DisciplinaCriacaoRequisicao(@NotBlank String semestre, @NotBlank String codigo,
        @NotBlank String nome, String descricao, @Min(1) int creditos, @NotBlank String professorId,
        @NotBlank String cursoId) { }
