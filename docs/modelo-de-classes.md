# Modelo de classes

O diagrama Mermaid do README apresenta as entidades principais e suas associações. Este documento registra as responsabilidades para manter o modelo alinhado com as classes Java.

| Classe | Responsabilidade |
|---|---|
| `Usuario` | Identidade, credenciais protegidas, papel (`ALUNO`, `PROFESSOR` ou `SECRETARIA`) e identificador acadêmico. Os perfis são valores do enum `Papel`, não subclasses Java separadas. |
| `Curso` | Nome, total de créditos e IDs das disciplinas que compõem o currículo. |
| `Disciplina` | Código, semestre, créditos, valor em reais, professor, curso, capacidade, estado da oferta e dias/horários da turma. |
| `PeriodoMatricula` | Semestre, datas de início/fim e estado do período. |
| `Inscricao` | Vínculo do aluno com disciplina e semestre, ordem da opção, tipo e estado de processamento. |
| `NotificacaoCobranca` | Evento demonstrativo de cobrança por aluno e semestre, com disciplinas confirmadas e data do envio. |
| `Papel`, `TipoOpcao`, `StatusPeriodo`, `StatusInscricao` | Enums usados na autorização, preferência e processamento da matrícula. |

## Serviços de aplicação

- `AutenticacaoService`: valida credenciais e emite token.
- `MatriculaService`: valida janela de matrícula, preferências e capacidade.
- `FechamentoSemestreService`: aplica mínimo de três alunos e máximo de 60.
- `CobrancaGateway`: porta chamada pelo fechamento para notificar as disciplinas confirmadas; `CobrancaGatewayMongo` persiste o evento em `notificacoes_cobranca` e permite visualizar os envios na aba da Secretaria.
- `PrecificacaoService`: aplica o valor padrão por crédito e calcula preços; `ResumoFinanceiroService` calcula as estimativas por aluno e o resumo da Secretaria.
- `NotificacaoCobrancaRepository`: consulta e atualiza as notificações por semestre e aluno, evitando duplicação ao reprocessar o mesmo semestre.
- `ProfessorController`: restringe a consulta da lista de alunos ao professor responsável.
- `SecretariaController`: cadastra cursos, disciplinas e usuários, aloca docentes e controla períodos.

Cada documento `Disciplina` guarda `cursoId` e `professorId`; `Curso.disciplinasIds` mantém a lista das disciplinas vinculadas. O cadastro da secretaria atualiza os dois lados dessa associação. A turma também guarda dias da semana e horários de início e fim, que alimentam a grade e o calendário do aluno após o fechamento.

O valor padrão de demonstração é R$ 125,00 por crédito, configurável pela variável `VALOR_POR_CREDITO`; a Secretaria também pode informar um valor personalizado ao cadastrar a disciplina. Durante as matrículas, o resumo soma as primeiras opções e mostra as alternativas sem incluí-las no total previsto; após o fechamento, soma somente as disciplinas confirmadas. Valores ausentes em documentos antigos são preenchidos na inicialização.

O trabalho não fornece contrato ou endereço de um sistema financeiro real. Por isso, o gateway grava no MongoDB a notificação e o total como integração demonstrável; uma implementação HTTP externa pode substituir `CobrancaGatewayMongo` quando a universidade disponibilizar essa API.

## Persistência

As entidades são documentos MongoDB com identificadores próprios. As referências entre documentos são guardadas por ID para manter cada agregado independente e evitar carregar grafos desnecessários. A validação de capacidade acontece na camada de serviço; para concorrência real em produção, a inclusão deverá ser protegida por operação atômica ou transação compatível com o cluster.
