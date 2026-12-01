# Diagrama de Classes

O diagrama representa as entidades centrais e os serviços de domínio envolvidos na inscrição e na promoção da lista de espera.

```mermaid
classDiagram
  direction LR

  class Workshop {
    +String id
    +String title
    +String description
    +String topic
    +String instructorName
    +String location
    +Number capacity
    +Date registrationDeadline
    +Date startsAt
    +Date endsAt
    +WorkshopStatus status
    +update(changes)
    +changeStatus(nextStatus)
    +canReceiveEnrollment(at) Boolean
    +canRecordAttendance() Boolean
  }

  class Participant {
    +String id
    +String fullName
    +String email
    +String phone
    +Number age
    +update(changes)
  }

  class Enrollment {
    +String id
    +String workshopId
    +String participantId
    +EnrollmentStatus status
    +AttendanceStatus attendance
    +Date canceledAt
    +cancel()
    +confirm()
    +recordAttendance(attendance)
  }

  class WorkshopState {
    <<abstract>>
    +String status
    +assertCanTransitionTo(nextStatus)
    +canReceiveEnrollment() Boolean
    +canRecordAttendance() Boolean
  }

  class InMemoryEventPublisher {
    +subscribe(eventName, handler)
    +publish(event)
  }

  class PromoteWaitlistedParticipantObserver {
    +handle(event)
  }

  Workshop "1" --> "0..*" Enrollment : possui
  Participant "1" --> "0..*" Enrollment : realiza
  Workshop *-- WorkshopState : estado atual
  InMemoryEventPublisher o-- PromoteWaitlistedParticipantObserver : notifica
  PromoteWaitlistedParticipantObserver ..> Enrollment : promove
```

## Enumerações

```mermaid
classDiagram
  class WorkshopStatus {
    <<enumeration>>
    PLANNED
    REGISTRATION_OPEN
    IN_PROGRESS
    COMPLETED
    CANCELED
  }

  class EnrollmentStatus {
    <<enumeration>>
    CONFIRMED
    WAITLISTED
    CANCELED
  }

  class AttendanceStatus {
    <<enumeration>>
    PENDING
    PRESENT
    ABSENT
  }
```
