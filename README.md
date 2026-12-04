# Universidade Monstros — Sistema de Matrículas

> Uma experiência acadêmica monstruosamente organizada: alunos escolhem disciplinas, professores acompanham turmas e a secretaria prepara cada semestre.

![Java](https://img.shields.io/badge/Java-25-orange) ![Spring%20Boot](https://img.shields.io/badge/Spring%20Boot-4.0.x-6DB33F) ![React](https://img.shields.io/badge/React-Vite-646CFF) ![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248) ![Status](https://img.shields.io/badge/status-prot%C3%B3tipo%20acad%C3%AAmico-blue)

## Índice

- [Status do projeto](#status-do-projeto)
- [Links úteis](#links-úteis)
- [Sobre o projeto](#sobre-o-projeto)
- [Funcionalidades](#funcionalidades-principais)
- [Histórias de usuário](#histórias-de-usuário)
- [Tecnologias](#tecnologias-utilizadas)
- [Arquitetura](#arquitetura)
- [Instalação e execução](#instalação-e-execução)
- [Estrutura de pastas](#estrutura-de-pastas)
- [Demonstração](#demonstração)
- [Testes](#testes)
- [Documentação](#documentação)
- [Autores e contribuição](#autores-e-contribuição)

## Status do projeto

Protótipo acadêmico funcional para apresentação do Laboratório 03. Os principais fluxos estão implementados; após o fechamento, as matrículas confirmadas geram notificações de cobrança persistidas no MongoDB e consultáveis pela Secretaria.

## Links úteis

- Repositório GitHub: [MayraSantos06/sistema-matricula](https://github.com/MayraSantos06/sistema-matricula).
- Protótipo local: instruções em [Instalação e execução](#instalação-e-execução).
- Documentos do projeto: diretório [`docs/`](docs/).
- Template de referência: [template_README.md](https://github.com/joaopauloaramuni/desenvolvimento-e-integracao-de-aplicacoes-web/blob/main/TEMPLATES/template_README.md).

## Sobre o projeto

Projeto acadêmico do Laboratório 03 da disciplina DIAW. O sistema simula a matrícula semestral da Universidade Monstros, com uma interface inspirada no campus e em seus personagens. A proposta cobre o fluxo da secretaria, a escolha de disciplinas por alunos, a consulta de turmas por professores e o aviso ao sistema de cobranças.

O tema é lúdico; as regras de negócio são as do enunciado: quatro disciplinas obrigatórias como primeira opção, até duas alternativas, limite de 60 estudantes por turma e abertura da disciplina no semestre seguinte quando houver ao menos três inscrições confirmadas.

## Funcionalidades principais

- Login por usuário e senha para aluno, professor e secretaria.
- Consulta do currículo semestral e das disciplinas disponíveis.
- Seleção de quatro opções obrigatórias e até duas alternativas.
- Cancelamento e alteração de escolhas durante o período de matrícula.
- Limite de 60 inscrições por disciplina.
- Fechamento do período com ativação a partir de três inscritos e cancelamento abaixo desse mínimo.
- Consulta de alunos matriculados por disciplina para professores.
- Notificação do sistema de cobranças após confirmação das matrículas.
- Administração de cursos, disciplinas, usuários e períodos pela secretaria.
- Cadastro de dias e horários por turma, exibidos na grade, no calendário semanal e no portal do professor após o fechamento.
- Valor semestral por disciplina, previsão do custo para o aluno e resumo financeiro de todos os alunos para a Secretaria. O padrão demonstrativo é R$ 125,00 por crédito (`VALOR_POR_CREDITO`); a Secretaria pode definir um valor personalizado no cadastro.
- Navegação do aluno ajustada ao período: opções durante as inscrições; grade e calendário após o encerramento.

O adaptador de cobrança deste protótipo persiste no MongoDB uma notificação por aluno e semestre, com as disciplinas confirmadas, os preços individuais, o total e a data do envio. A aba **Cobranças** permite conferir os registros e o resumo financeiro dos alunos. Como o enunciado não fornece endereço nem contrato de uma API financeira, este módulo demonstra a integração por uma porta substituível; quando a universidade fornecer a API real, o adaptador poderá encaminhar o mesmo evento a ela.

## Histórias de usuário

### Aluno

- Como aluno, quero entrar com meu usuário e senha para acessar minhas funções acadêmicas.
- Como aluno, quero consultar as disciplinas e vagas do semestre para planejar minha matrícula.
- Como aluno, quero selecionar quatro primeiras opções e até duas alternativas.
- Como aluno, quero alterar ou cancelar minhas opções enquanto o período estiver aberto.
- Como aluno, quero acompanhar o resultado do fechamento e consultar minha grade e calendário com dias e horários.

### Professor

- Como professor, quero consultar as turmas atribuídas a mim.
- Como professor, quero ver os alunos confirmados em cada turma para preparar as aulas.

### Secretaria

- Como secretaria, quero cadastrar cursos, disciplinas, alunos e professores.
- Como secretaria, quero definir docente, dias e horários para cada turma.
- Como secretaria, quero abrir e encerrar períodos de matrícula e processar as turmas conforme as regras.
- Como secretaria, quero que o sistema notifique a cobrança sobre as disciplinas confirmadas.

## Tecnologias utilizadas

### Front-end

- React com Vite e JavaScript.
- CSS responsivo com identidade visual própria da Universidade Monstros.

### Back-end

- Java 25 e Spring Boot 4.0.x.
- Apache Maven (Maven Wrapper incluído).
- Spring Web MVC, Spring Data MongoDB, Spring Security e validação.
- Autenticação stateless com token JWT e senha armazenada com BCrypt.

### Dados e configuração

- MongoDB Atlas (MongoDB local também pode ser usado para desenvolvimento).
- Configurações sensíveis via variáveis de ambiente; nenhum segredo deve ser versionado.

## Arquitetura

Aplicação monolítica organizada em camadas. O React consome uma API REST; os controllers recebem requisições, os serviços aplicam regras de matrícula, os repositórios acessam o MongoDB e um adaptador representa a integração com cobranças. Spring Security protege as rotas e associa permissões aos papéis.

```mermaid
flowchart LR
  U[Aluno / Professor / Secretaria] --> FE[React + Vite]
  FE -->|REST + JWT| API[API Spring Boot]
  API --> SEC[Spring Security]
  API --> SVC[Serviços de domínio]
  SVC --> REP[Spring Data MongoDB]
  REP --> DB[(MongoDB Atlas)]
  SVC --> BILL[Porta de cobrança]
  SVC --> PRICE[Serviço financeiro]
```

### Casos de uso

```mermaid
flowchart LR
  aluno[Aluno] --> login((Entrar no sistema))
  aluno --> verCurriculo((Consultar currículo))
  aluno --> matricular((Escolher disciplinas))
  aluno --> cancelar((Alterar ou cancelar escolhas))
  aluno --> consultarGrade((Consultar grade e calendário))
  professor[Professor] --> login
  professor --> consultarTurma((Consultar alunos da turma))
  secretaria[Secretaria] --> login
  secretaria --> gerir((Gerenciar cursos, disciplinas e usuários))
  secretaria --> alocar((Alocar docentes e horários))
  secretaria --> abrir((Abrir período de matrícula))
  secretaria --> fechar((Fechar período e processar turmas))
  fechar --> cobrar((Enviar notificação de cobrança))
  cobrar --> financeiro[Sistema de cobranças]
```

### Modelo de classes

```mermaid
classDiagram
  class Usuario {
    +String id
    +String nome
    +String email
    +String senhaHash
    +Papel papel
    +String identificadorAcademico
    +String cursoId
  }
  class Curso {
    +String id
    +String nome
    +int creditos
    +List~String~ disciplinasIds
  }
  class Disciplina {
    +String id
    +String semestre
    +String codigo
    +String nome
    +String descricao
    +int creditos
    +BigDecimal valor
    +int capacidade
    +List~String~ diasSemana
    +String horarioInicio
    +String horarioFim
    +boolean ativa
    +String professorId
    +String cursoId
  }
  class PeriodoMatricula {
    +String id
    +String semestre
    +Instant inicio
    +Instant fim
    +StatusPeriodo status
  }
  class Inscricao {
    +String id
    +String alunoId
    +String disciplinaId
    +String semestre
    +int ordem
    +TipoOpcao tipo
    +StatusInscricao status
    +Instant criadaEm
  }
  class NotificacaoCobranca {
    +String id
    +String semestre
    +String alunoId
    +List~String~ disciplinasIds
    +Map valoresDisciplinas
    +BigDecimal valorTotal
    +Instant enviadaEm
  }
  class CobrancaGateway {
    <<interface>>
    +notificar(semestre, alunoId, disciplinasConfirmadas)
  }
  class NotificacaoCobrancaRepository {
    <<interface>>
    +findBySemestreAndAlunoId(semestre, alunoId)
    +findBySemestreOrderByEnviadaEmDesc(semestre)
  }
  class Papel {
    <<enumeration>>
    ALUNO
    PROFESSOR
    SECRETARIA
  }
  class TipoOpcao {
    <<enumeration>>
    PRIMEIRA_OPCAO
    ALTERNATIVA
  }
  class StatusPeriodo {
    <<enumeration>>
    RASCUNHO
    ABERTO
    ENCERRADO
  }
  class StatusInscricao {
    <<enumeration>>
    PENDENTE
    CONFIRMADA
    ALTERNATIVA
    CANCELADA
    DISCIPLINA_CANCELADA
  }
  Usuario --> Papel
  PeriodoMatricula --> StatusPeriodo
  Curso "1" --> "*" Disciplina : compõe
  Usuario "1" --> "*" Disciplina : professorId
  PeriodoMatricula "1" --> "*" Inscricao : recebe
  Usuario "1" --> "*" Inscricao : alunoId
  Disciplina "1" --> "*" Inscricao : recebe
  Usuario "1" --> "*" NotificacaoCobranca : alunoId
  Disciplina "1" --> "*" NotificacaoCobranca : disciplinasIds
  CobrancaGateway --> NotificacaoCobrancaRepository : persiste
```

As histórias de usuário também estão detalhadas em [`docs/requisitos-e-historias.md`](docs/requisitos-e-historias.md). O diagrama de classes e as decisões de modelagem estão em [`docs/modelo-de-classes.md`](docs/modelo-de-classes.md). As rotas e os exemplos de requisição estão em [`docs/api.md`](docs/api.md).

As versões anteriores dos diagramas mantidos neste README podem ser consultadas no [histórico de commits do arquivo](https://github.com/MayraSantos06/sistema-matricula/commits/main/README.md).

## Instalação e execução

### Pré-requisitos

- JDK 25.
- Node.js 20 ou superior e npm.
- MongoDB Atlas ou uma instância local compatível.
- Maven Wrapper do projeto (não é necessário instalar Maven globalmente).

### Variáveis de ambiente

O back-end carrega `backend/.env` automaticamente, tanto ao iniciar pela raiz quanto pela pasta `backend`. O arquivo fica fora do Git. Copie o modelo e altere os valores na sua máquina:

```powershell
Copy-Item backend\.env.example backend\.env
```

Também é possível definir as variáveis diretamente no terminal ou na configuração local da IDE.

| Variável | Descrição | Exemplo local |
|---|---|---|
| `MONGODB_URI` | URI de conexão do MongoDB | Local: `mongodb://localhost:27017/sistema-matricula`; Atlas: URI `mongodb+srv://` do cluster |
| `JWT_SECRET` | Segredo de assinatura com pelo menos 32 caracteres | `troque-por-um-segredo-local-com-32-caracteres` |
| `PORT` | Porta HTTP da API | `60400` |
| `FRONTEND_ORIGIN` | Origem permitida pelo CORS | `http://localhost:5173` |
| `DEMO_MODE` | Insere contas e dados de demonstração na inicialização | `true` |

Nunca publique credenciais reais do Atlas ou tokens no Git.

### Banco de dados

Crie o banco `sistema-matricula` no Atlas, inclua seu IP na lista de acesso e crie um usuário de banco. No `backend/.env`, use a URI `mongodb+srv://` fornecida em **Connect > Drivers**, com usuário e senha do banco e o caminho `/sistema-matricula` antes dos parâmetros. Se a senha tiver caracteres especiais, codifique-os para URL. A aplicação cria as coleções ao salvar os primeiros documentos. Com `DEMO_MODE=true`, os dados demonstrativos são inseridos na inicialização.

### Inicialização

Para habilitar contas e dados demonstrativos, mantenha `DEMO_MODE=true` no `backend/.env` durante o desenvolvimento. O modo demo cria:

No PowerShell, antes de iniciar a API:

```powershell
Copy-Item backend\.env.example backend\.env
notepad backend\.env
```

| Perfil | E-mail | Senha |
|---|---|---|
| Aluno (Mike) | `mike@monstros.edu` | `mike2026` |
| Aluna de demonstração (Boo) | `boo@monstros.edu` | `boo2026` |
| Aluna de demonstração (Celia) | `celia@monstros.edu` | `celia2026` |
| Aluno de demonstração (Randall) | `randall@monstros.edu` | `randall2026` |
| Aluno de demonstração (George) | `george@monstros.edu` | `george2026` |
| Aluno de demonstração (Fungus) | `fungus@monstros.edu` | `fungus2026` |
| Professor (Sulley) | `sulley@monstros.edu` | `sulley2026` |
| Secretaria (Roz) | `secretaria@monstros.edu` | `roz2026` |

No modo demo, seis alunos (incluindo Mike) recebem opções principais distribuídas pelas seis turmas iniciais. Assim, as disciplinas alcançam o mínimo de três inscritos e Mike pode conferir uma grade confirmada depois do encerramento.

Essas credenciais são apenas para desenvolvimento local. Não habilite o modo demo em produção.

Terminal 1 — API (execute a partir da raiz do repositório):

```powershell
.\mvnw.cmd -f backend\pom.xml spring-boot:run
```

Antes, copie e configure `backend/.env` conforme a seção acima. Se usar MongoDB local, confirme que o serviço está em execução; no Atlas, confirme que o IP está liberado.

Terminal 2 — interface (também a partir da raiz):

```powershell
cd frontend
npm install
npm run dev
```

Abra `http://localhost:5173`. A API fica em `http://localhost:60400`.

## Estrutura de pastas

```text
backend/       API Spring Boot, domínio e persistência MongoDB
frontend/      aplicação React + Vite
docs/          histórias, regras e diagramas do projeto
```

## Demonstração

Com `DEMO_MODE=true` e a API e o front-end em execução, apresente o fluxo nesta ordem:

1. Entre como Secretaria (`secretaria@monstros.edu`) e confirme ou abra o período `2026.2`.
2. Entre como Mike (`mike@monstros.edu`), confira as disciplinas com dias e horários e registre quatro primeiras opções e até duas alternativas.
3. Volte à Secretaria e encerre o período para processar as turmas.
4. Entre novamente como Mike e mostre **Minha grade** e **Calendário** com as disciplinas confirmadas.
5. Entre como professor (`sulley@monstros.edu`) para consultar as turmas e as listas de alunos confirmados.

As senhas de demonstração estão na seção [Inicialização](#inicialização).

## Testes

Os testes unitários do back-end usam JUnit 5 e Mockito e cobrem autenticação, validação e gravação de opções de matrícula, cancelamento em período fechado, encerramento do semestre, quantidade mínima de alunos, uso de alternativas e listagem de disciplinas canceladas.

Para executar a suíte no Windows, na pasta raiz do repositório, rode:

```powershell
.\mvnw.cmd -f backend\pom.xml test
```

Os cenários funcionais e as regras de negócio estão descritos em [`docs/requisitos-e-historias.md`](docs/requisitos-e-historias.md).

## Documentação

- [Histórias de usuário e regras de negócio](docs/requisitos-e-historias.md)
- [Modelo de classes e decisões](docs/modelo-de-classes.md)
- [Documentação oficial Spring Boot](https://docs.spring.io/spring-boot/)
- [Documentação Spring Data MongoDB](https://docs.spring.io/spring-data/mongodb/reference/)
- [React](https://react.dev/)
- [Vite](https://vite.dev/)
- [MongoDB Atlas](https://www.mongodb.com/docs/atlas/)

## Autores e contribuição

Projeto acadêmico desenvolvido por Mayra Santos para a disciplina DIAW. Contribuições devem manter atualizados os diagramas, as histórias e o código correspondente.

## Licença

Uso acadêmico. Marcas e personagens de *Monstros S.A.* pertencem aos seus respectivos titulares; a temática é uma homenagem estudantil sem afiliação comercial.
