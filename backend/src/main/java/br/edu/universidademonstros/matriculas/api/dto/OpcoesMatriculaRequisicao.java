package br.edu.universidademonstros.matriculas.api.dto;
import jakarta.validation.constraints.NotNull;
import java.util.List;
public record OpcoesMatriculaRequisicao(@NotNull List<String> primeirasOpcoes, @NotNull List<String> alternativas) { }
