package br.edu.universidademonstros.matriculas.api.dto;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Pattern;
import java.util.List;
import java.math.BigDecimal;
import jakarta.validation.constraints.DecimalMin;
public record DisciplinaCriacaoRequisicao(@NotBlank String semestre, @NotBlank String nome,
        String descricao, @Min(1) int creditos, @NotEmpty List<@NotBlank String> diasSemana,
        @NotBlank @Pattern(regexp = "^([01]\\d|2[0-3]):[0-5]\\d$") String horarioInicio,
        @NotBlank @Pattern(regexp = "^([01]\\d|2[0-3]):[0-5]\\d$") String horarioFim,
        @NotBlank String professorId,
        @NotBlank String cursoId,
        @DecimalMin(value = "0.01", message = "O valor da disciplina deve ser maior que zero.") BigDecimal valor) { }
