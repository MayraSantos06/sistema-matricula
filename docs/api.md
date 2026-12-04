# API REST

Base local: `http://localhost:60400/api`. Exceto pelo login, as rotas exigem `Authorization: Bearer <token>`. O token é obtido por `POST /auth/login` e expira após oito horas.

## Login

`POST /auth/login`

```json
{ "email": "mike@monstros.edu", "senha": "mike2026" }
```

## Aluno

| Método | Rota | Uso |
|---|---|---|
| `GET` | `/disciplinas?semestre=2026.2` | Consultar oferta, vagas, dias e horários das turmas. |
| `GET` | `/matriculas/minhas?semestre=2026.2` | Consultar próprias opções. |
| `GET` | `/matriculas/minhas/resumo-financeiro?semestre=2026.2` | Consultar valores individuais e total previsto/confirmado do aluno autenticado. |
| `PUT` | `/matriculas/minhas?semestre=2026.2` | Salvar quatro primeiras opções e até duas alternativas. |
| `DELETE` | `/matriculas/minhas?semestre=2026.2` | Cancelar escolhas durante o período aberto. |

Exemplo de envio:

```json
{
  "primeirasOpcoes": ["id-disciplina-1", "id-disciplina-2", "id-disciplina-3", "id-disciplina-4"],
  "alternativas": ["id-disciplina-5", "id-disciplina-6"]
}
```

Cada disciplina expõe seu valor em reais. Durante o período aberto, o serviço financeiro soma as primeiras opções; as alternativas aparecem com seus valores, mas não entram na previsão inicial. Depois do fechamento, o total considera somente as disciplinas confirmadas.

## Professor

| Método | Rota | Uso |
|---|---|---|
| `GET` | `/professor/disciplinas` | Listar disciplinas ligadas ao professor autenticado. |
| `GET` | `/professor/disciplinas/{id}/alunos` | Ver alunos confirmados; só o docente responsável tem acesso. |

## Secretaria

As rotas a seguir exigem papel `SECRETARIA`.

| Método | Rota | Uso |
|---|---|---|
| `GET`, `POST` | `/secretaria/usuarios` | Listar pessoas (sem hashes) e criar conta. |
| `GET`, `POST` | `/secretaria/cursos` | Listar e cadastrar cursos. |
| `GET`, `POST` | `/secretaria/disciplinas` | Listar e cadastrar disciplinas vinculadas a curso e professor, com dias, horários e valor. |
| `PUT` | `/secretaria/disciplinas/{id}/professor` | Alocar um professor à turma. |
| `POST` | `/secretaria/periodos` | Criar período aberto. |
| `POST` | `/secretaria/periodos/{semestre}/encerrar` | Processar turmas e avisos de cobrança. |
| `GET` | `/secretaria/cobrancas/notificacoes?semestre=2026.2` | Consultar notificações de cobrança persistidas após fechamento. |
| `GET` | `/secretaria/cobrancas/resumo?semestre=2026.2` | Consultar disciplinas, preços e total de cada aluno. |
| `POST` | `/secretaria/cobrancas/notificacoes/2026.2/sincronizar` | Gerar ou atualizar avisos para matrículas já confirmadas em período encerrado. |
| `GET` | `/periodos/atual` | Consultar o período aberto. |

O calendário não possui uma rota separada: a interface combina disciplinas com seus dias/horários e as inscrições do aluno (`CONFIRMADA`). Ele fica disponível na navegação do aluno depois do fechamento do período.

## Caminho de uma matrícula

1. O aluno autentica e consulta a oferta.
2. O aluno envia as quatro primeiras opções e zero a duas alternativas. A API valida duplicidade, semestre, período, capacidade e papel.
3. A secretaria encerra o período. Turmas com menos de três solicitações são canceladas; as primeiras opções válidas ocupam vagas até 60 por disciplina.
4. Alternativas tentam substituir primeiras opções não atendidas. Uma alternativa não usada não vira matrícula nem cobrança.
5. A API persiste no MongoDB uma notificação por aluno com disciplinas confirmadas. A Secretaria consulta esses registros; o adaptador é demonstrativo, pois o enunciado não especifica uma API financeira externa.
