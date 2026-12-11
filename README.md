# Ledger — Personal Finance Tracker

A full-stack final project:

- **Frontend:** React 18 + Vite + React Router (`frontend/`)
- **Backend:** Spring Boot 3.4 REST API with Spring Security + JWT (`backend/`)
- **Database:** PostgreSQL 16

The React app never touches the database. Every read and write goes through the Spring Boot API.

## Features

| Requirement | Where it is met |
| --- | --- |
| Frontend talks to backend | Every screen calls `/api/...` (`frontend/src/api.js`) |
| User interaction (login) | Register, sign in, sign out, JWT session (`AuthPage.jsx`, `AuthController.java`) |
| CRUD | Transactions: create, read, update, delete. Budgets: create, read, update, delete |
| Daily / weekly / monthly / yearly | Period tabs on Overview, Transactions and Reports (`/api/summary?period=`, `/api/transactions?period=`) |
| Income tracking and money left | Income entries, plus "Money left" = total income − total expenses |

### API

| Method | Path | Notes |
| --- | --- | --- |
| POST | `/api/auth/register` | `{name, email, password}` → token + user |
| POST | `/api/auth/login` | `{email, password}` → token + user |
| GET | `/api/auth/me` | Current user (needs token) |
| GET | `/api/transactions?period=&type=&q=` | `period`: all, daily, weekly, monthly, yearly |
| POST | `/api/transactions` | Create |
| PUT | `/api/transactions/{id}` | Update |
| DELETE | `/api/transactions/{id}` | Delete |
| GET | `/api/budgets` | Includes spent this month and % used |
| POST / PUT / DELETE | `/api/budgets[/{id}]` | Create, update, delete |
| GET | `/api/summary?period=` | Totals, category breakdown, chart series, money left |
| POST | `/api/demo/reset` | Restores the sample data |

Every transaction and budget belongs to the signed-in user. Other users' records return 404.

## Run it locally

You need: **Java 21**, **Maven 3.9+**, **Node 18+**, and **Docker** (or a local PostgreSQL).

### 1. Start the database

```bash
docker compose up -d
```

This starts PostgreSQL on port 5432 with database `ledger`, user `ledger`, password `ledger`. The tables are created automatically on first start.

### 2. Start the backend

```bash
cd backend
mvn spring-boot:run
```

The API runs on http://localhost:8080. For production, set `JWT_SECRET` (at least 32 characters) and the `DB_*` variables.

### 3. Start the frontend

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173, create an account, and the sample data loads automatically. The Vite dev server forwards `/api` to the backend.

## Project layout

```
ledger/
├── backend/            Spring Boot API
│   └── src/main/java/com/ledger/
│       ├── auth/           register, login, me
│       ├── security/       JWT service and filter
│       ├── config/         security and CORS
│       ├── transaction/    entity, repository, CRUD controller
│       ├── budget/         entity, repository, CRUD controller
│       ├── summary/        totals and chart data
│       ├── common/         periods, categories, sample data, error handling
│       └── user/           user entity
├── frontend/           React app
│   └── src/
│       ├── pages/          Overview, Transactions, Budgets, Reports, Login/Register
│       ├── forms.jsx       add/edit transaction and budget modals
│       ├── api.js          fetch wrapper for the API
│       └── auth.jsx        session handling
└── docker-compose.yml  PostgreSQL
```

## Configuration

Backend (environment variables, all optional for local development):

| Variable | Default |
| --- | --- |
| `DB_URL` | `jdbc:postgresql://localhost:5432/ledger` |
| `DB_USER` / `DB_PASSWORD` | `ledger` / `ledger` |
| `JWT_SECRET` | development value (change it) |
| `CORS_ORIGINS` | `http://localhost:5173,http://localhost:4173` |
| `PORT` | `8080` |
