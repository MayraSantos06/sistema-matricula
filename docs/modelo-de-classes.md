# Modelo de classes

O diagrama Mermaid do README apresenta as entidades principais e suas associações. Este documento registra as responsabilidades para manter o modelo alinhado com as classes Java.

| Classe | Responsabilidade |
|---|---|
| `Usuario` | Identidade, credenciais protegidas e papel de acesso. |
| `Aluno` | Dados acadêmicos do aluno e vínculo com curso. |
| `Professor` | Identificação docente e disciplinas ministradas. |
| `Secretaria` | Representação do papel administrativo. |
| `Curso` | Nome, carga de créditos e disciplinas do currículo. |
| `Disciplina` | Código, créditos, docente, capacidade e situação no semestre. |
| `PeriodoMatricula` | Datas de início/fim e estado do período. |
| `Inscricao` | Preferência do aluno por disciplina, ordem e estado de processamento. |

## Serviços de aplicação

- `AutenticacaoService`: valida credenciais e emite token.
- `MatriculaService`: valida janela de matrícula, preferências e capacidade.
- `FechamentoSemestreService`: aplica mínimo de três alunos e máximo de 60.
- `CobrancaGateway`: porta substituível para comunicar disciplinas confirmadas.
- `ConsultaTurmaService`: restringe a consulta de alunos ao professor responsável.

Cada documento `Disciplina` guarda `cursoId` e `professorId`; `Curso.disciplinasIds` mantém a lista das disciplinas vinculadas. O cadastro da secretaria atualiza os dois lados dessa associação.

## Persistência

As entidades são documentos MongoDB com identificadores próprios. As referências entre documentos são guardadas por ID para manter cada agregado independente e evitar carregar grafos desnecessários. A validação de capacidade acontece na camada de serviço; para concorrência real em produção, a inclusão deverá ser protegida por operação atômica ou transação compatível com o cluster.
