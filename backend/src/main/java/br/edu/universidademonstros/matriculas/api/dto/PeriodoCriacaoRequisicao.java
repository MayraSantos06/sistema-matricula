package br.edu.universidademonstros.matriculas.api.dto;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.Instant;
public record PeriodoCriacaoRequisicao(@NotBlank String semestre, @NotNull Instant inicio, @NotNull Instant fim) { }
