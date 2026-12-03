# Modelo de classes

O diagrama Mermaid do README apresenta as entidades principais e suas associações. Este documento registra as responsabilidades para manter o modelo alinhado com as classes Java.

| Classe | Responsabilidade |
|---|---|
| `Usuario` | Identidade, credenciais protegidas, papel (`ALUNO`, `PROFESSOR` ou `SECRETARIA`) e identificador acadêmico. Os perfis são valores do enum `Papel`, não subclasses Java separadas. |
| `Curso` | Nome, total de créditos e IDs das disciplinas que compõem o currículo. |
| `Disciplina` | Código, semestre, créditos, professor, curso, capacidade, estado da oferta e dias/horários da turma. |
| `PeriodoMatricula` | Semestre, datas de início/fim e estado do período. |
| `Inscricao` | Vínculo do aluno com disciplina e semestre, ordem da opção, tipo e estado de processamento. |
| `Papel`, `TipoOpcao`, `StatusPeriodo`, `StatusInscricao` | Enums usados na autorização, preferência e processamento da matrícula. |

## Serviços de aplicação

- `AutenticacaoService`: valida credenciais e emite token.
- `MatriculaService`: valida janela de matrícula, preferências e capacidade.
- `FechamentoSemestreService`: aplica mínimo de três alunos e máximo de 60.
- `CobrancaGateway`: porta substituível para comunicar disciplinas confirmadas.
- `ProfessorController`: restringe a consulta da lista de alunos ao professor responsável.
- `SecretariaController`: cadastra cursos, disciplinas e usuários, aloca docentes e controla períodos.

Cada documento `Disciplina` guarda `cursoId` e `professorId`; `Curso.disciplinasIds` mantém a lista das disciplinas vinculadas. O cadastro da secretaria atualiza os dois lados dessa associação. A turma também guarda dias da semana e horários de início e fim, que alimentam a grade e o calendário do aluno após o fechamento.

## Persistência

As entidades são documentos MongoDB com identificadores próprios. As referências entre documentos são guardadas por ID para manter cada agregado independente e evitar carregar grafos desnecessários. A validação de capacidade acontece na camada de serviço; para concorrência real em produção, a inclusão deverá ser protegida por operação atômica ou transação compatível com o cluster.
