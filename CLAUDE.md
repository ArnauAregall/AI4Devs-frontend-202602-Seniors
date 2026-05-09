# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**LTI - Talent Tracking System** is a full-stack application for managing candidates, positions, and interviews in a recruitment workflow. It follows Clean Architecture patterns with Domain-Driven Design (DDD) principles.

**Architecture**: Monorepo with two distinct applications:
- **Frontend**: React 18 + TypeScript + React Router + React Bootstrap
- **Backend**: Express + TypeScript + Prisma ORM + PostgreSQL

## Quick Start

### Prerequisites
- Node.js (v16+)
- Docker and Docker Compose (for PostgreSQL database)

### Initial Setup
```bash
# Start PostgreSQL database
docker-compose up -d

# Install frontend dependencies
cd frontend && npm install

# Install backend dependencies
cd ../backend && npm install

# Generate Prisma client and run migrations
npx prisma generate
npx prisma migrate dev
ts-node seed.ts
```

### Development
```bash
# Terminal 1: Backend development server (with auto-reload)
cd backend
npm run dev

# Terminal 2: Frontend development server
cd frontend
npm start
```

**Access URLs**:
- Frontend: http://localhost:3000
- Backend API: http://localhost:3010
- Swagger API Docs: http://localhost:3010/api-docs (when backend is running)

### Building for Production
```bash
# Backend
cd backend
npm run build

# Frontend
cd frontend
npm run build
```

## Project Structure

```
/backend
  /src
    /application      - Application logic (services, validators)
    /domain          - Business logic (entity models, domain services)
    /infrastructure  - Data access layer (repositories, database queries)
    /presentation    - HTTP layer (controllers, request/response handling)
    /routes          - Express route definitions
    /tests           - Test files (unit, integration)
  /prisma            - Prisma ORM schema and migrations
  
/frontend
  /src
    /components      - React components
    /services        - API client services, utilities
    /assets          - Images, static files
  /public            - Static HTML and assets
```

## Architecture & Key Patterns

### Backend Architecture: Clean Architecture + DDD

The backend follows a layered architecture with clear separation of concerns:

1. **Domain Layer** (`/src/domain`): 
   - Pure business logic with entity models (Candidate, Position, Interview, Application, etc.)
   - Domain models define the "what" and business rules
   - No external dependencies or frameworks

2. **Application Layer** (`/src/application`):
   - Use case implementation (CandidateService, PositionService)
   - Orchestrates domain logic and coordinates with infrastructure
   - Handles validation and business process coordination

3. **Infrastructure Layer** (`/src/infrastructure`):
   - Database access via Prisma ORM
   - External service integrations
   - File upload handling (multer)

4. **Presentation Layer** (`/src/presentation`):
   - Express request handlers (controllers)
   - Route definitions (`/src/routes`)
   - HTTP request/response mapping

### Key DDD Concepts Applied
- **Entities**: Candidate, Position, Interview, Employee, Company, Application
- **Value Objects**: Education, WorkExperience, InterviewStep, InterviewFlow
- **Aggregates**: Candidate is root aggregate (contains Education, WorkExperience, Application)
- **Repositories**: Data access abstraction layer (currently partial, improvement documented in ManifestoBuenasPracticas.md)
- **Domain Services**: CandidateService, PositionService encapsulate cross-entity logic

### Frontend Architecture
- **Component-based**: React components organized by feature/domain
- **Service layer**: API client services for backend communication
- **Router**: React Router v6 for page navigation

## Database Schema

The PostgreSQL schema includes:
- **Candidates**: Job applicants with personal details, education, and work experience
- **Positions**: Open job positions
- **Applications**: Candidate applications for positions
- **Interviews**: Interview records (type: phone, technical, cultural)
- **Interview Flows**: Custom interview process definitions for positions
- **Employees**: Company staff managing recruitment

Full schema documentation: `backend/ModeloDatos.md`
API Specification: `backend/api-spec.yaml`

## Testing

### Backend Tests
```bash
cd backend

# Run all tests
npm test

# Run tests in watch mode
npm test -- --watch

# Run specific test file
npm test -- candidateService.test.ts
```

Tests are located alongside source files (`*.test.ts`). Jest is configured with ts-jest preset for TypeScript support.

### Frontend Tests
```bash
cd frontend

# Run tests (Jest configured in package.json)
npm test
```

## Code Quality & Standards

### Style & Formatting
- **ESLint**: Configured in `backend/.eslintrc.js` (extends prettier)
- **Prettier**: Configured in `backend/.prettierrc` for code formatting
- Run before committing: `npm run build` enforces TypeScript strict mode

### TypeScript Configuration
- **Strict mode enabled** in both frontend and backend
- Target ES5 for compatibility
- Source maps included for debugging

### SOLID Principles & Best Practices
The codebase aims to follow SOLID principles with DDD. Refer to `backend/ManifestoBuenasPracticas.md` for:
- Expected design patterns and principles
- Examples of "before/after" code improvements
- Recommendations for current implementation gaps
- Guidelines for factories, repositories, and domain events

Key principle: **Domain models should not depend on infrastructure** — inject dependencies rather than creating instances directly.

## Environment Variables

Create `.env` in project root (already provided):
```
DB_PASSWORD=<postgres_password>
DB_USER=<postgres_user>
DB_NAME=<postgres_database>
DB_PORT=5432
DATABASE_URL="postgresql://${DB_USER}:${DB_PASSWORD}@localhost:${DB_PORT}/${DB_NAME}"
```

## Common Development Tasks

### Add a New Feature
1. Define domain models in `backend/src/domain/models/` if needed
2. Implement domain/business logic
3. Create application service in `backend/src/application/services/`
4. Add repository method in `backend/src/infrastructure/` (if data access needed)
5. Create route handler in `backend/src/routes/`
6. Build React component in `frontend/src/components/`
7. Create API service in `frontend/src/services/`
8. Write tests for service/component

### Run Database Migrations
```bash
cd backend
npx prisma migrate dev          # Create and apply new migration
npx prisma migrate reset        # Reset database (careful!)
npx prisma studio              # Browse database via GUI
```

### Update Prisma Schema
1. Edit `backend/prisma/schema.prisma`
2. Run `npx prisma migrate dev --name <description>`
3. Regenerate client: `npx prisma generate`

## Important Files & Entry Points

- **Backend Entry**: `backend/src/index.ts` — Express server initialization
- **Frontend Entry**: `frontend/src/index.tsx` — React app bootstrap
- **Database Schema**: `backend/prisma/schema.prisma` — ORM model definitions
- **API Routes**: `backend/src/routes/` — Express route handlers
- **Domain Models**: `backend/src/domain/models/` — Core business entity definitions
- **Services**: `backend/src/application/services/` — Business logic implementation

## Git Workflow

Current branch: `feat/frontend-kanban-AAA` — Frontend kanban board feature development

When submitting PRs:
- Reference the corresponding task/issue
- Include backend changes in separate commits from frontend if possible
- Ensure tests pass: `npm test` in both directories
- Build succeeds: `npm run build` in both directories

## Known Gaps & Improvement Areas

(From `backend/ManifestoBuenasPracticas.md`)

1. **Repository Pattern**: Currently partial implementation — not all data access is abstracted through repositories
2. **Dependency Injection**: Domain classes directly depend on concrete PrismaClient — should use DI
3. **Domain Events**: Not implemented — would enable decoupled event handling
4. **Factory Pattern**: Could be used more extensively for complex object creation
5. **Interface Segregation**: Service interfaces could be more granular

These are documented with improvement examples in the manifesto file.

## Useful Commands Summary

```bash
# Development
npm run dev              # Backend: start with hot reload
npm start              # Frontend: start dev server

# Building
npm run build          # Both: compile TypeScript to dist/build

# Testing
npm test               # Run tests
npm test -- --watch   # Watch mode

# Database
npx prisma migrate dev # Create and apply migration
npx prisma studio     # Visual database browser
ts-node seed.ts       # Seed database with sample data

# Code quality
npm run build          # Validates TypeScript strict mode
```
