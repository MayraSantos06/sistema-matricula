# Requisitos e histórias de usuário

## Atores

- **Aluno:** consulta o currículo, envia suas opções e acompanha a situação.
- **Professor:** consulta as disciplinas que ministra e a lista de inscritos.
- **Secretaria:** administra cadastros e períodos, e executa o fechamento semestral.
- **Sistema de cobranças:** recebe a notificação após a confirmação das inscrições.

## Histórias de usuário

### Autenticação

- Como aluno, professor ou funcionário da secretaria, quero entrar com usuário e senha para acessar somente as funções permitidas ao meu papel.
- Como usuário autenticado, quero encerrar minha sessão para impedir o acesso por outra pessoa no mesmo dispositivo.

### Matrícula do aluno

- Como aluno, quero consultar o currículo ativo e as disciplinas oferecidas no semestre para planejar minha matrícula.
- Como aluno, quero escolher exatamente quatro disciplinas como primeira opção e até duas alternativas para registrar minhas preferências.
- Como aluno, quero alterar ou cancelar minhas escolhas enquanto o período estiver aberto.
- Como aluno, quero ver vagas disponíveis e o estado de cada disciplina para tomar decisões informadas.
- Como aluno, quero receber confirmação do envio e saber se minha inscrição foi aceita, ficou como alternativa ou não foi contemplada.
- Como aluno, quero consultar minha grade e o calendário semanal com dias e horários depois do encerramento das matrículas.

### Professor

- Como professor, quero ver as disciplinas que ministro para selecionar uma turma.
- Como professor, quero consultar os alunos matriculados em uma disciplina para preparar as aulas.

### Secretaria

- Como funcionário da secretaria, quero cadastrar cursos, disciplinas, docentes e alunos para manter o currículo correto.
- Como funcionário da secretaria, quero informar os dias e horários de cada turma para que alunos e professores consultem a agenda correta.
- Como funcionário da secretaria, quero definir e abrir o período de matrícula para controlar quando os alunos podem fazer alterações.
- Como funcionário da secretaria, quero fechar o período para confirmar as turmas com pelo menos três inscritos e cancelar as demais.
- Como funcionário da secretaria, quero que a capacidade de 60 alunos seja respeitada e novas inscrições sejam impedidas quando as vagas acabarem.
- Como funcionário da secretaria, quero que o sistema de cobranças seja notificado sobre as disciplinas confirmadas de cada aluno.

## Regras de negócio

| Código | Regra |
|---|---|
| RN01 | Matrícula e cancelamento só são permitidos durante período aberto. |
| RN02 | Cada aluno registra quatro primeiras opções obrigatórias e no máximo duas alternativas. |
| RN03 | Uma disciplina aceita no máximo 60 inscrições; ao atingir o limite, deixa de aceitar novas inscrições. |
| RN04 | No fechamento, disciplina com três ou mais inscritos é confirmada; com menos de três, é cancelada. |
| RN05 | O aluno autenticado acessa apenas seus próprios dados de matrícula. |
| RN06 | O professor consulta a lista somente das disciplinas que ministra. |
| RN07 | A secretaria pode administrar cadastros e executar abertura/fechamento do período. |
| RN08 | A cobrança é notificada apenas para disciplinas confirmadas, após o fechamento. |
| RN09 | Senhas são armazenadas como hash BCrypt; nunca em texto puro. |
| RN10 | As quatro primeiras opções não podem repetir disciplinas; as alternativas também não podem duplicá-las. |
| RN11 | No fechamento, alternativas podem ocupar vagas de primeiras opções não atendidas, respeitando mínimo e capacidade; alternativas não usadas não são cobradas. |

## Critérios de aceite essenciais

1. Credenciais inválidas não recebem token de acesso.
2. Usuário sem papel adequado recebe resposta de acesso negado.
3. Não é possível incluir a 61ª inscrição em uma disciplina.
4. Fora do período aberto, o aluno não consegue alterar as opções.
5. Ao fechar o período, as disciplinas com menos de três inscrições ficam canceladas.
6. A integração de cobrança registra a notificação das disciplinas confirmadas.

## Decisão de interpretação

O enunciado chama as quatro primeiras opções de obrigatórias e as duas adicionais de optativas. O protótipo preserva essa terminologia como **preferências**: o envio de quatro primeiras opções é exigido e as alternativas são opcionais. A distribuição automática entre primeira opção e alternativa pode depender das regras acadêmicas da universidade; neste projeto, a seleção mantém ordem e estado explícitos, e o fechamento confirma até a capacidade disponível.
