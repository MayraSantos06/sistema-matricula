package br.edu.universidademonstros.matriculas.servico;

import br.edu.universidademonstros.matriculas.dominio.Disciplina;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import java.math.BigDecimal;
import java.math.RoundingMode;

@Service
public class PrecificacaoService {
    private final BigDecimal valorPorCredito;

    public PrecificacaoService(@Value("${app.precificacao.valor-por-credito:125.00}") BigDecimal valorPorCredito) {
        this.valorPorCredito = valorPorCredito.setScale(2, RoundingMode.HALF_UP);
    }

    public BigDecimal calcularValorPadrao(int creditos) {
        return valorPorCredito.multiply(BigDecimal.valueOf(creditos)).setScale(2, RoundingMode.HALF_UP);
    }

    public BigDecimal valorDaDisciplina(Disciplina disciplina) {
        return disciplina.getValor() == null ? calcularValorPadrao(disciplina.getCreditos()) : disciplina.getValor();
    }

    public BigDecimal valorCadastro(int creditos, BigDecimal valorInformado) {
        return valorInformado == null ? calcularValorPadrao(creditos) : valorInformado.setScale(2, RoundingMode.HALF_UP);
    }
}
