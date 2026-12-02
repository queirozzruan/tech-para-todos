# Tech para Todos

Plataforma para organizar oficinas gratuitas de tecnologia destinadas à comunidade. O projeto reúne uma página pública responsiva e uma API RESTful para cadastrar oficinas e participantes, controlar inscrições, vagas, lista de espera e presença.

O sistema foi desenvolvido como trabalho final da disciplina de Análise e Projeto de Sistemas II e como apoio tecnológico à Atividade Curricular de Extensão (ACE). Na ação extensionista, a equipe pode divulgar uma oficina aberta ao público, receber inscrições e registrar a participação da comunidade.

## Integrantes

- Ruan Queiroz — [@queirozzruan](https://github.com/queirozzruan)
- Alex Silva — [@alexsilva2](https://github.com/alexsilva2)

## Funcionalidades

- Página pública para apresentar o projeto e listar oficinas com inscrições abertas.
- CRUD completo de oficinas e participantes.
- Inscrição usando participante existente ou cadastro feito no mesmo pedido.
- Controle automático de capacidade e lista de espera.
- Cancelamento de inscrição com promoção automática da primeira pessoa da fila.
- Bloqueio de inscrição duplicada e de conflito de horário.
- Controle do ciclo de vida da oficina.
- Registro de presença ou ausência.
- Validação dos dados de entrada com Zod.
- Tratamento padronizado de erros HTTP.
- Documentação OpenAPI interativa.

## Regras de negócio

1. Somente oficinas com status `REGISTRATION_OPEN` e dentro do prazo aceitam inscrições.
2. Enquanto houver vagas, a inscrição recebe o status `CONFIRMED`.
3. Quando a capacidade for atingida, novas inscrições recebem o status `WAITLISTED`.
4. Ao cancelar uma inscrição confirmada, a primeira pessoa da lista de espera é promovida automaticamente.
5. Um participante não pode possuir duas inscrições ativas na mesma oficina.
6. Uma vaga confirmada não pode gerar conflito com outra oficina no mesmo horário.
7. Presença ou ausência somente pode ser registrada em inscrição confirmada.
8. As transições de status das oficinas devem respeitar o fluxo definido pelo domínio.

## Arquitetura

O projeto segue Clean Architecture e DDD, mantendo o domínio independente de Express, Prisma ou qualquer detalhe de infraestrutura:

```text
src/
├── domain/                 # Entidades, enums, erros e estados do domínio
├── application/            # Casos de uso, portas e observadores
├── infrastructure/         # Prisma, repositórios, mapeadores e eventos
├── interfaces/http/        # Controllers, rotas, validações e middlewares
├── config/                 # Composição e injeção das dependências
├── docs/                   # Configuração do contrato OpenAPI
├── app.js                  # Configuração do Express
└── server.js               # Inicialização do servidor
```

O fluxo de uma requisição é:

```text
Route → Controller → Use Case → Repository Port → Prisma Repository → SQLite
```

Os diagramas entregues estão em:

- [Diagrama de classes](diagrams/class-diagram.md)
- [Diagrama de arquitetura](diagrams/architecture-diagram.md)

## Padrões de projeto

### State — GoF comportamental

Aplicado em `src/domain/states` e na entidade `Workshop`. Cada estado define quais transições são permitidas e se a oficina pode receber inscrições ou registrar presença. Isso evita condicionais extensas e permite acrescentar comportamentos sem modificar a entidade principal, favorecendo o princípio Open/Closed.

### Observer — GoF comportamental

Aplicado em `InMemoryEventPublisher` e `PromoteWaitlistedParticipantObserver`. Quando uma inscrição confirmada é cancelada, o caso de uso publica o evento `ConfirmedEnrollmentCanceled`; o observador reage promovendo a primeira inscrição da lista de espera. O cancelamento permanece desacoplado da política de promoção.

### Repository — GRASP/Padrão arquitetural

As portas `WorkshopRepository`, `ParticipantRepository` e `EnrollmentRepository` abstraem a persistência. Os casos de uso dependem dessas abstrações e recebem suas implementações por injeção de dependência. Nos testes, elas são substituídas por repositórios em memória.

### Controller — GRASP

Os controllers recebem as requisições HTTP, encaminham os dados validados aos casos de uso e constroem as respostas. Nenhuma regra de negócio é implementada nessa camada.

## Princípios SOLID

- **Single Responsibility:** entidades, casos de uso, controllers e repositórios possuem responsabilidades separadas.
- **Open/Closed:** novos estados e observadores podem ser acrescentados sem alterar o fluxo principal.
- **Liskov Substitution:** repositórios Prisma e repositórios em memória respeitam os mesmos contratos esperados pelos casos de uso.
- **Interface Segregation:** as portas de persistência são específicas para cada agregado.
- **Dependency Inversion:** casos de uso dependem de abstrações e as implementações são conectadas em `src/config/container.js`.

## Tecnologias

- Node.js 18+
- Express.js
- Prisma ORM e SQLite
- Zod
- Jest e Supertest
- Swagger UI Express e swagger-autogen
- ESLint e Prettier
- HTML, CSS e JavaScript no frontend público

## Como executar

### Pré-requisitos

- Node.js 18 ou superior
- Git

### Instalação

```bash
git clone https://github.com/queirozzruan/tech-para-todos.git
cd tech-para-todos
cp .env.example .env
npm install
npm run setup
npm run dev
```

No PowerShell, substitua o comando de cópia por:

```powershell
Copy-Item .env.example .env
```

O script `setup` gera o Prisma Client, aplica todas as migrations no SQLite e atualiza o contrato Swagger. Ele deve ser executado uma vez após a instalação.

Aplicação pública: <http://localhost:3000>

Swagger UI: <http://localhost:3000/api-docs>

Contrato OpenAPI: <http://localhost:3000/api-docs/swagger.json>

## Endpoints principais

| Método   | Rota                                        | Descrição                         |
| -------- | ------------------------------------------- | --------------------------------- |
| `GET`    | `/api/v1/health`                            | Verifica a disponibilidade da API |
| `POST`   | `/api/v1/workshops`                         | Cria uma oficina                  |
| `GET`    | `/api/v1/workshops`                         | Lista e filtra oficinas           |
| `GET`    | `/api/v1/workshops/:id`                     | Busca uma oficina                 |
| `PUT`    | `/api/v1/workshops/:id`                     | Atualiza uma oficina              |
| `DELETE` | `/api/v1/workshops/:id`                     | Exclui uma oficina                |
| `PATCH`  | `/api/v1/workshops/:id/status`              | Altera o status de uma oficina    |
| `POST`   | `/api/v1/participants`                      | Cadastra um participante          |
| `GET`    | `/api/v1/participants`                      | Lista participantes               |
| `GET`    | `/api/v1/participants/:id`                  | Busca um participante             |
| `PUT`    | `/api/v1/participants/:id`                  | Atualiza um participante          |
| `DELETE` | `/api/v1/participants/:id`                  | Exclui um participante            |
| `POST`   | `/api/v1/workshops/:workshopId/enrollments` | Realiza uma inscrição             |
| `GET`    | `/api/v1/workshops/:workshopId/enrollments` | Lista inscrições da oficina       |
| `PATCH`  | `/api/v1/enrollments/:id/cancel`            | Cancela uma inscrição             |
| `PATCH`  | `/api/v1/enrollments/:id/attendance`        | Registra presença ou ausência     |

Os parâmetros, exemplos e códigos de resposta `200`, `201`, `204`, `400`, `404`, `409` e `500` estão detalhados no Swagger.

## Testes e qualidade

```bash
npm test
npm run test:coverage
npm run lint
npm run format:check
```

A suíte possui testes unitários e de integração com Jest, Supertest, mocks e repositórios em memória. A cobertura global verificada durante o desenvolvimento ficou acima de 80%, superando o mínimo de 40% exigido.

### Funcionalidade desenvolvida com TDD

A promoção automática da lista de espera foi desenvolvida pelo ciclo vermelho-verde-refatoração:

1. **Vermelho:** o teste foi criado primeiro no commit `67eaa2c`, descrevendo que o cancelamento de uma inscrição confirmada deveria promover a primeira inscrição em espera. Nesse ponto, os módulos ainda não existiam e o teste falhava.
2. **Verde:** o commit `cd74b65` implementou entidade, caso de uso, publicador de eventos, Observer, persistência e endpoints até o teste passar.
3. **Refatoração:** as responsabilidades foram separadas entre `CancelEnrollmentUseCase`, `InMemoryEventPublisher` e `PromoteWaitlistedParticipantObserver`, mantendo a suíte verde e o caso de uso testável com mocks.

## Banco de dados

O ambiente local usa SQLite. O Prisma mantém três entidades relacionadas:

- `Workshop`: dados e ciclo de vida da oficina.
- `Participant`: pessoa da comunidade inscrita nas atividades.
- `Enrollment`: associação entre oficina e participante, incluindo status e presença.

Para abrir a interface visual do banco:

```bash
npx prisma studio
```

## Organização do trabalho

O histórico do Git registra a contribuição dos dois integrantes, branches de funcionalidades, Pull Requests e commits seguindo Conventional Commits. Exemplos de prefixos utilizados: `feat`, `test`, `docs`, `fix`, `refactor` e `chore`.

## ACE

A aplicação apoia uma ação extensionista aberta à comunidade, mas a entrega da ACE também exige a realização efetiva da oficina. A equipe ainda deve organizar e anexar ao relatório:

- identificação, data e local da ação;
- descrição das atividades e resultados;
- de duas a cinco fotos ou vídeo de até um minuto;
- autorizações de uso de imagem;
- reflexão colaborativa;
- declaração assinada pelo responsável pelo público atendido;
- assinaturas exigidas no modelo da faculdade.

## Licença

Este projeto está sob a licença MIT.
