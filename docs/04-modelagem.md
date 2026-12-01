# 4. Modelagem

## 4.1. Banco de dados (PostgreSQL)

Três tabelas, com chaves `uuid` e enums gravados como texto. O esquema é criado por *migration* do EF Core; em desenvolvimento a API também insere dados de demonstração.

```mermaid
erDiagram
    Users ||--o{ AdoptionRequests : "faz"
    Animals ||--o{ AdoptionRequests : "recebe"

    Users {
        uuid Id PK
        string FullName
        string Email UK
        string Phone "opcional"
        string Role "SuperAdmin | Admin | Adopter"
        string PasswordHash
        timestamptz CreatedAt
    }

    Animals {
        uuid Id PK
        string Name
        string Species "Canine | Feline | Other"
        string Sex "Female | Male"
        string Size "Small | Medium | Large"
        int ApproximateAgeMonths
        date IntakeDate
        string Description "opcional"
        bool IsVaccinated
        bool IsNeutered
        bool IsDewormed
        string PhotoUrl "opcional"
        string Status "Available | InTreatment | Adopted"
        timestamptz CreatedAt
    }

    AdoptionRequests {
        uuid Id PK
        uuid AnimalId FK
        uuid AdopterId FK
        string Phone
        string Housing
        string Routine
        string Message "opcional"
        string Status "Pending | Approved | Rejected"
        string RejectionReason "só se recusada"
        timestamptz CreatedAt
        timestamptz DecidedAt "quando decidida"
    }
```

## 4.2. Domínio

As entidades têm setters privados e métodos de fábrica; qualquer regra violada lança `DomainException`. Os atributos são os mesmos das tabelas acima.

```mermaid
classDiagram
    class User {
        +UserRoleEnum Role
        +Register(...)$ User
        +ChangeRole(role)
    }

    class Animal {
        +AnimalStatusEnum Status
        +Register(profile, status, now)$ Animal
        +Update(profile, status, now)
        +SetPhoto(url)
        +MarkAsAdopted()
        +RestoreAvailability()
    }

    class AdoptionRequest {
        +AdoptionStatusEnum Status
        +Submit(animal, adopter, details, acceptsTerms, now)$ AdoptionRequest
        +Approve(now)
        +Reject(reason, now)
        +UndoApproval()
    }

    User "1" --> "0..*" AdoptionRequest : adotante
    Animal "1" --> "0..*" AdoptionRequest : animal
```

## 4.3. Estados

**Animal.** A equipe alterna entre *Disponível* e *Em tratamento*; *Adotado* só vem da aprovação de uma adoção (RN-07). Animal *Em tratamento* não pode ser adotado.

```mermaid
stateDiagram-v2
    [*] --> Disponivel : cadastro
    [*] --> EmTratamento : cadastro
    Disponivel --> EmTratamento : edição
    EmTratamento --> Disponivel : edição
    Disponivel --> Adotado : aprovar adoção
    Adotado --> Disponivel : desfazer aprovação

    state "Disponível" as Disponivel
    state "Em tratamento" as EmTratamento
```

**Pedido de adoção.** *Recusado* é final, mas o adotante pode fazer um novo pedido para o mesmo animal.

```mermaid
stateDiagram-v2
    [*] --> Pendente : adotante envia
    Pendente --> Aprovado : equipe aprova
    Pendente --> Recusado : equipe recusa (com motivo)
    Aprovado --> Pendente : equipe desfaz
    Recusado --> [*]
```

## 4.4. Sequência: aprovar adoção

O fluxo mais importante: muda o pedido e o animal em uma única gravação (RNF-07).

```mermaid
sequenceDiagram
    autonumber
    actor EQ as Equipe
    participant F as Front
    participant S as API (AdoptionService)
    participant D as Domínio
    participant DB as PostgreSQL

    EQ->>F: clica em "Aprovar"
    F->>S: POST /api/adoptions/{id}/approve
    Note over S: exige papel Admin ou SuperAdmin
    S->>DB: carrega pedido e animal
    S->>D: Approve(now)
    D->>D: exige pedido Pendente
    D->>D: Animal.MarkAsAdopted (exige Disponível)
    S->>DB: grava as duas mudanças juntas
    S-->>F: 200 com o pedido
```
