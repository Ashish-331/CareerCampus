# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

React + Vite (SPA connecting to the existing Express/Prisma backend API in `backend/`)

## Users

Primary users are students and early-career individuals exploring career paths by taking a categorized self-evaluation and reviewing their category-by-category score report.

## Product Purpose

CareerCompass enables students to register/sign in, complete a structured multiple-choice evaluation organized by career/evaluation categories, and receive a category score report to understand their strengths and career fit.

## Positioning

A focused, categorized student evaluation and career-guidance assessment backed by structured per-category scoring (`categories`, `questions`, `options` with numeric values, `attempts`, `responses`, and `report_scores`).

## Operating Context

- Web browser SPA (`frontend/`, React + Vite + `react-router-dom`) connecting to the Express REST API (`backend/src/server.js`, default port `5000`, PostgreSQL via Prisma).
- Student routes: Landing (`/`), About Us (`/about`), Sign In / Register (`/auth`), Authenticated Home (`/home`), 3-Stage Evaluation (`/evaluate`), Past Reports (`/reports`), Printable PDF Report (`/reports/:attemptId`), and Profile (`/profile`).
- Hidden Admin route: `/admin` (unlinked from student UI; requires `role === "admin"`).
- Core evaluation flow: Stage 1 (10 mixed fill-in-the-blank + calibration MCQs) → Stage 2 (16 skill-aligned MCQs drawn from the 70+ pool) → Stage 3 (4+ LLM-generated / pool-matched dynamic follow-ups, logged permanently into the pool, reaching 30+ total questions) → Submit to generate `report_scores` + OpenAI-compatible LLM personality & career alignment printable PDF report.

## Capabilities and Constraints

- **Confirmed backend capabilities:** Student & hidden admin JWT auth (`/api/v1/auth/register`, `/login`, `/admin/login`, `/me` GET/PATCH), Zod request validation, 70+ seeded question pool (`stage` 1/2/3, `fill_blank` + `mcq`), 3-stage adaptive engine (`/api/v1/attempts/start`, `/:id`, `/:id/responses`, `/:id/advance`, `/:id/submit`, `/:id/report`), OpenAI-compatible LLM generation + fallback (`llm.service.js`), and admin studio CRUD (`/api/v1/admin/*`, `/api/v1/settings/public`).
- **Configuration note:** Live LLM question generation and report synthesis use `LLM_BASE_URL`, `LLM_MODEL`, and `LLM_API_KEY` in `backend/.env` (falling back gracefully to deterministic synthesis when `LLM_API_KEY` is blank).
- **Seed data note:** Initial 70 questions and default admin credentials (`admin@careercompass.local`) are seeded via `backend/prisma/seed.js` and customizable via `/admin`.

## Brand Commitments

- Product name: **CareerCompass** (backend root message: `"Student Evaluation API Running"`).

## Evidence on Hand

- `backend/prisma/schema.prisma`: PostgreSQL schema for `users`, `categories`, `questions`, `options`, `attempts`, `responses`, and `report_scores`.
- `backend/src/app.js`, `backend/src/routes/`, `backend/src/controllers/`, `backend/src/services/`: Express 5 API implementation.
- No existing frontend code, copy deck, or seeded question data in the repository; sample categories/questions for UI preview must not be presented as final curriculum data.

## Product Principles

- Keep the assessment flow focused and low-friction so students can complete an evaluation without distraction.
- Make category structure, progress, and score breakdowns transparent and easy to interpret.
- Preserve clear boundaries with the existing Express/Prisma API contract and data model.

## Accessibility & Inclusion

Web accessibility baseline: keyboard-navigable forms and question options, clear focus states, sufficient color contrast, and screen-reader-friendly labels for assessment controls and score reports.
