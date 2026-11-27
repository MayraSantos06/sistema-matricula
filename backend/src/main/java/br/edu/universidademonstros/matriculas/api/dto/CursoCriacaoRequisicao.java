package br.edu.universidademonstros.matriculas.api.dto;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import java.util.List;
public record CursoCriacaoRequisicao(@NotBlank String nome, @Min(1) int creditos, List<String> disciplinasIds) { }
