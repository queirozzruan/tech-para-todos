# Diagrama de Arquitetura

As dependências apontam das camadas externas para as internas. O domínio não conhece Express, Prisma ou SQLite.

```mermaid
flowchart TB
  Client[Frontend público / Postman / Swagger UI]

  subgraph Interfaces[Interfaces — HTTP]
    Routes[Routes + validação Zod]
    Controllers[Controllers]
    Middleware[Middlewares de erro]
  end

  subgraph Application[Application]
    UseCases[Use Cases]
    Ports[Repository Ports]
    Observer[Observer de lista de espera]
  end

  subgraph Domain[Domain]
    Entities[Workshop / Participant / Enrollment]
    States[State das oficinas]
    DomainErrors[Erros e invariantes]
  end

  subgraph Infrastructure[Infrastructure]
    Repositories[Prisma Repositories]
    Mappers[Mappers]
    Events[Event Publisher]
    Prisma[Prisma Client]
    SQLite[(SQLite)]
  end

  Container[Composition Root / DI Container]

  Client --> Routes
  Routes --> Controllers
  Controllers --> UseCases
  UseCases --> Entities
  UseCases --> Ports
  Entities --> States
  UseCases --> Events
  Events --> Observer
  Observer --> Ports
  Repositories -. implementam .-> Ports
  Repositories --> Mappers
  Repositories --> Prisma
  Prisma --> SQLite
  Middleware -. trata falhas de .-> Interfaces
  Container -. injeta dependências .-> Controllers
  Container -. injeta dependências .-> UseCases
  Container -. conecta .-> Repositories
```

## Fluxo de inscrição

```mermaid
sequenceDiagram
  actor Pessoa as Pessoa da comunidade
  participant API as EnrollmentController
  participant UC as EnrollParticipantUseCase
  participant WR as WorkshopRepository
  participant ER as EnrollmentRepository
  participant DB as SQLite

  Pessoa->>API: POST /workshops/:id/enrollments
  API->>UC: execute(workshopId, participante)
  UC->>WR: findById(workshopId)
  WR->>DB: SELECT workshop
  DB-->>WR: oficina
  UC->>ER: countConfirmedByWorkshop(workshopId)
  ER->>DB: COUNT inscrições confirmadas
  DB-->>ER: quantidade
  alt Há vaga
    UC->>ER: create(CONFIRMED)
  else Lotação atingida
    UC->>ER: create(WAITLISTED)
  end
  ER->>DB: INSERT enrollment
  UC-->>API: inscrição criada
  API-->>Pessoa: 201 Created
```
