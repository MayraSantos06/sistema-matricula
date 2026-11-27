package br.edu.universidademonstros.matriculas.servico;

import java.util.List;

/** Porta de integração; substitua a implementação por um cliente HTTP quando a API de cobrança existir. */
public interface CobrancaGateway {
    void notificar(String semestre, String alunoId, List<String> disciplinasConfirmadas);
}
