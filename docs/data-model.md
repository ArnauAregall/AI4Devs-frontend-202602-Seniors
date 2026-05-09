# Data Model — LTI Talent Tracking System

## 1. Entity Analysis

---

### `Company`
Top-level organisation that owns positions and employs staff.

| Field | Type | Description |
|-------|------|-------------|
| id | int PK | Primary key |
| name | varchar(100) UK | Unique company name |

Relationships: A Company has many Employees. A Company has many Positions.

---

### `Employee`
Internal staff member of a Company who conducts interviews.

| Field | Type | Description |
|-------|------|-------------|
| id | int PK | Primary key |
| companyId | int FK | Owning Company |
| name | varchar | Display name |
| email | varchar UK | Unique login email |
| role | varchar | Job role / title |
| isActive | boolean | Soft-delete flag |

Relationships: An Employee belongs to exactly one Company. An Employee conducts many Interviews.

Design decision: `isActive` is used for soft deletion rather than removing rows, preserving historical interview records.

---

### `Candidate`
External job applicant with personal details, education, and work history.

| Field | Type | Description |
|-------|------|-------------|
| id | int PK | Primary key |
| firstName | varchar(100) | Given name |
| lastName | varchar(100) | Family name |
| email | varchar(255) UK | Unique contact email |
| phone | varchar(15)? | Optional phone |
| address | varchar(100)? | Optional address |

Relationships: A Candidate has many Education records, many WorkExperience records, many Resume files, and many Applications.

Design decision: Email is the unique identity key — it acts as a natural deduplication guard at the boundary.

---

### `Education`
Academic qualification belonging to a Candidate.

| Field | Type | Description |
|-------|------|-------------|
| id | int PK | Primary key |
| candidateId | int FK | Owning Candidate |
| institution | varchar(100) | School / university |
| title | varchar(250) | Degree / certificate title |
| startDate | datetime | Enrolment date |
| endDate | datetime? | Graduation date (null = ongoing) |

Relationships: An Education record belongs to exactly one Candidate.

---

### `WorkExperience`
Professional role held by a Candidate.

| Field | Type | Description |
|-------|------|-------------|
| id | int PK | Primary key |
| candidateId | int FK | Owning Candidate |
| company | varchar(100) | Employer name |
| position | varchar(100) | Role title |
| description | varchar(200)? | Optional responsibilities summary |
| startDate | datetime | Start of employment |
| endDate | datetime? | End of employment (null = current) |

Relationships: A WorkExperience belongs to exactly one Candidate.

---

### `Resume`
Uploaded CV file attached to a Candidate.

| Field | Type | Description |
|-------|------|-------------|
| id | int PK | Primary key |
| candidateId | int FK | Owning Candidate |
| filePath | varchar(500) | Storage path or URL |
| fileType | varchar(50) | MIME type (e.g. application/pdf) |
| uploadDate | datetime | Upload timestamp |

Relationships: A Resume belongs to exactly one Candidate. A Candidate may have multiple Resume versions.

---

### `InterviewType`
Catalogue of interview kinds (e.g. Phone Screen, Technical, Cultural Fit).

| Field | Type | Description |
|-------|------|-------------|
| id | int PK | Primary key |
| name | varchar | Display name |
| description | varchar? | Optional explanation |

Relationships: An InterviewType is referenced by many InterviewSteps.

---

### `InterviewFlow`
Ordered pipeline template defining the stages a Position uses.

| Field | Type | Description |
|-------|------|-------------|
| id | int PK | Primary key |
| description | varchar? | Optional summary |

Relationships: An InterviewFlow has many InterviewSteps (ordered). An InterviewFlow is assigned to many Positions.

Design decision: Flows are reusable templates — multiple Positions can share the same flow, decoupling the pipeline definition from any single job opening.

---

### `InterviewStep`
One ordered stage within an InterviewFlow, linked to an InterviewType.

| Field | Type | Description |
|-------|------|-------------|
| id | int PK | Primary key |
| interviewFlowId | int FK | Parent InterviewFlow |
| interviewTypeId | int FK | Kind of interview for this step |
| name | varchar | Label for this stage |
| orderIndex | int | Sequence position within the flow |

Relationships: An InterviewStep belongs to one InterviewFlow and references one InterviewType. An InterviewStep can be the `currentInterviewStep` for many Applications. An InterviewStep has many Interviews conducted within it.

---

### `Position`
A job opening published by a Company, following a specific InterviewFlow.

| Field | Type | Description |
|-------|------|-------------|
| id | int PK | Primary key |
| companyId | int FK | Owning Company |
| interviewFlowId | int FK | Assigned pipeline template |
| title | varchar | Job title |
| description | text | Short description |
| status | varchar | Workflow state (Draft / Open / Closed) |
| isVisible | boolean | Public visibility flag |
| location | varchar | Work location |
| jobDescription | text | Full JD content |
| requirements | text? | Required qualifications |
| responsibilities | text? | Role responsibilities |
| salaryMin | float? | Minimum salary |
| salaryMax | float? | Maximum salary |
| employmentType | varchar? | Full-time / Part-time / Contract |
| benefits | text? | Perks and benefits |
| companyDescription | text? | Company blurb for the listing |
| applicationDeadline | datetime? | Closing date |
| contactInfo | varchar? | Recruiter contact details |

Relationships: A Position belongs to one Company and uses one InterviewFlow. A Position receives many Applications.

Design decision: `status` and `isVisible` are separate — a Position can be fully drafted and approved internally (`status=Open`) before being made visible to candidates (`isVisible=true`), supporting a publishing workflow.

---

### `Application`
A Candidate's submission for a specific Position, tracking their current pipeline stage.

| Field | Type | Description |
|-------|------|-------------|
| id | int PK | Primary key |
| positionId | int FK | Applied Position |
| candidateId | int FK | Applying Candidate |
| applicationDate | datetime | Submission timestamp |
| currentInterviewStep | int FK | Current stage (InterviewStep) |
| notes | text? | Recruiter notes |

Relationships: An Application links exactly one Candidate to one Position. An Application tracks its current stage via `currentInterviewStep → InterviewStep`. An Application has many Interviews (one per completed stage).

Design decision: `currentInterviewStep` is a direct FK to `InterviewStep` rather than a simple status string — this keeps the UI kanban columns derived from the actual flow definition rather than a free-text field.

---

### `Interview`
A concrete interview event: one stage of one Application, conducted by one Employee.

| Field | Type | Description |
|-------|------|-------------|
| id | int PK | Primary key |
| applicationId | int FK | Parent Application |
| interviewStepId | int FK | Pipeline stage this interview covers |
| employeeId | int FK | Conducting interviewer |
| interviewDate | datetime | Scheduled/actual date |
| result | varchar? | Outcome (Pass / Fail / Pending) |
| score | int? | Numeric rating (domain-defined scale) |
| notes | text? | Interviewer notes / feedback |

Relationships: An Interview belongs to one Application, one InterviewStep, and one Employee.

Design decision: `score` and `result` are nullable to support scheduling interviews before the outcome is recorded. This allows the UI to show "scheduled" vs "completed" states without a separate status entity.

---

## 2. ERD

```mermaid
erDiagram
    Company {
        int id PK
        string name UK
    }

    Employee {
        int id PK
        int companyId FK
        string name
        string email UK
        string role
        boolean isActive
    }

    Candidate {
        int id PK
        string firstName
        string lastName
        string email UK
        string phone
        string address
    }

    Education {
        int id PK
        int candidateId FK
        string institution
        string title
        datetime startDate
        datetime endDate
    }

    WorkExperience {
        int id PK
        int candidateId FK
        string company
        string position
        string description
        datetime startDate
        datetime endDate
    }

    Resume {
        int id PK
        int candidateId FK
        string filePath
        string fileType
        datetime uploadDate
    }

    InterviewType {
        int id PK
        string name
        string description
    }

    InterviewFlow {
        int id PK
        string description
    }

    InterviewStep {
        int id PK
        int interviewFlowId FK
        int interviewTypeId FK
        string name
        int orderIndex
    }

    Position {
        int id PK
        int companyId FK
        int interviewFlowId FK
        string title
        string description
        string status
        boolean isVisible
        string location
        string jobDescription
        string requirements
        string responsibilities
        float salaryMin
        float salaryMax
        string employmentType
        string benefits
        string companyDescription
        datetime applicationDeadline
        string contactInfo
    }

    Application {
        int id PK
        int positionId FK
        int candidateId FK
        datetime applicationDate
        int currentInterviewStep FK
        string notes
    }

    Interview {
        int id PK
        int applicationId FK
        int interviewStepId FK
        int employeeId FK
        datetime interviewDate
        string result
        int score
        string notes
    }

    Company ||--o{ Employee : "employs"
    Company ||--o{ Position : "owns"

    Candidate ||--o{ Education : "has"
    Candidate ||--o{ WorkExperience : "has"
    Candidate ||--o{ Resume : "uploads"
    Candidate ||--o{ Application : "submits"

    Position ||--o{ Application : "receives"
    Position }o--|| InterviewFlow : "uses"

    InterviewFlow ||--o{ InterviewStep : "defines"
    InterviewFlow }o--o{ Position : "assigned to"

    InterviewStep }o--|| InterviewType : "typed as"
    InterviewStep ||--o{ Application : "tracks current stage"
    InterviewStep ||--o{ Interview : "conducted in"

    Application ||--o{ Interview : "has"

    Employee ||--o{ Interview : "conducts"
```
