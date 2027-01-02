# Supermarket Manager — Development Instructions

## 1. Project Overview

Supermarket Manager is a multi-tenant supermarket management SaaS application designed to manage daily retail operations, inventory, sales, purchases, customers, credit, expenses, loans and financial reporting.

The application is already deployed and operational. Existing functionality must be preserved during development.

## 2. Technology Stack

### Frontend

- React 19
- TypeScript
- Vite
- Tailwind CSS v4
- React Router
- Axios
- Lucide React
- Recharts

### Backend

- Node.js
- Express.js 5
- TypeScript
- TypeORM
- PostgreSQL
- Swagger/OpenAPI
- JWT authentication
- Argon2 password hashing
- Email OTP authentication
- Resend

### Infrastructure

- GitHub for version control
- Render for application hosting
- Neon PostgreSQL for production database hosting

## 3. Project Structure

- `frontend/` — React frontend application
- `backend/` — Express REST API
- `frontend/src/api/` — API integration
- `frontend/src/components/` — Reusable components
- `frontend/src/pages/` — Application pages
- `frontend/src/context/` — Authentication context
- `frontend/src/hooks/` — Custom hooks
- `frontend/src/utils/` — Utility functions
- `frontend/src/config/` — Navigation and permissions

Inspect the existing repository before making architectural assumptions.

## 4. Development Principles

- Preserve existing business logic.
- Prefer reusable components over duplicated implementations.
- Follow the existing project architecture.
- Use strict TypeScript typing.
- Avoid introducing unnecessary dependencies.
- Do not use `any` in newly written code unless justified.
- Keep components readable and maintainable.
- Use descriptive variable and function names.
- Avoid unrelated refactoring.
- Do not modify API contracts without explicit approval.
- Preserve authentication, authorization and tenant isolation.
- Do not silently change financial calculations.

## 5. Current Development Phase

The current priority is comprehensive mobile responsiveness.

Active branch:

`feat/mobile-responsiveness`

Latest confirmed implementation commit:

`08262dc`

Completed implementation milestones:

1. Responsive application layout and navigation.
2. Shared responsive UI components.
3. Dashboard responsiveness.
4. Sales management responsiveness.
5. Products and categories responsiveness.
6. Stock management responsiveness.

Remaining milestones:

7. Purchases.
8. Customers and credit.
9. Expenses.
10. Loans.
11. Financial reports.
12. Authentication pages.
13. Final visual verification and deployment.

Completed implementation milestones have passed production builds, but comprehensive mobile visual verification remains pending.

## 6. Responsive Design Standards

Use a mobile-first approach.

- Mobile: below 640px.
- Tablet: 640px to 1023px.
- Desktop: 1024px and above.
- Adapt table breakpoints according to content width.
- Support narrow screens starting at approximately 320px.
- Avoid horizontal page overflow.
- Allow horizontal scrolling inside desktop table containers when necessary.
- Use mobile record cards for wide data tables.
- Preserve all important information available in desktop tables.
- Use touch targets of approximately 44px or larger.
- Use full-width primary action buttons on narrow screens.
- Use readable form inputs with mobile-friendly font sizes.
- Ensure long product names and financial amounts wrap appropriately.
- Never truncate important financial amounts.
- Use appropriate numeric input modes.
- Preserve loading, error and empty states.
- Preserve existing desktop functionality.

## 7. Shared UI Components

Inspect and reuse these existing components:

- `frontend/src/components/ui/Card.tsx`
- `frontend/src/components/ui/StatCard.tsx`
- `frontend/src/components/ui/MobileRecord.tsx`
- `frontend/src/components/ui/ResponsiveModal.tsx`

MobileRecord exports MobileRecord and RecordField.

ResponsiveModal uses the native HTML dialog element and provides:

- Full-screen mobile dialogs.
- Centered desktop dialogs.
- Keyboard dismissal.
- Native focus containment.
- Background scroll prevention.
- Submission-related dismissal protection.

Modal implementations should use scrollable content and a separate, non-shrinking action footer.

Do not recreate these components unnecessarily.

## 8. Financial and Inventory Integrity

The application handles real business transactions.

Do not modify the following without explicit approval:

- Revenue calculations.
- Gross profit calculations.
- Net profit calculations.
- Inventory valuation.
- Buying and selling price calculations.
- Customer credit balances.
- Loan balances.
- Cash and Mobile Money balances.
- Stock movement quantities.
- Stock adjustment rules.
- Suggested reorder calculations.
- Purchase and sales transaction logic.

Preserve the existing `formatRwf` utility for displaying Rwandan francs.

If an existing financial inconsistency is discovered, report it separately rather than silently correcting it during a UI task.

## 9. Database and Security Restrictions

The production database is hosted on Neon and contains real business data.

Strict restrictions:

- Never run destructive database commands.
- Never run automated tests against production.
- Never reset, truncate or drop production tables.
- Never execute production migrations without explicit approval.
- Never expose database credentials, API keys, JWT secrets or environment variables.
- Never commit secrets or private environment files.
- Do not connect to production services unnecessarily.
- Use the dedicated `supermarket_manager_test` database for database-dependent automated testing.
- Verify database configuration before running backend tests.
- Do not modify authentication or authorization during responsiveness tasks.

Dependency security auditing remains outstanding. Do not execute `npm audit fix --force` without explicit approval.

## 10. Git Workflow

Before starting a task:

- Check the current branch.
- Check the working directory status.
- Inspect existing changes.
- Preserve user modifications.

During development:

- Work on the current feature branch.
- Keep changes scoped to the requested milestone.
- Avoid unrelated modifications.
- Remove trailing whitespace.
- Use descriptive conventional commit messages.

After completing a milestone:

1. Run the appropriate production build.
2. Run `git diff --check`.
3. Review `git diff --stat`.
4. Review `git status --short`.
5. Report the results.
6. Request approval before committing and pushing.

Do not merge into main, force-push, rewrite Git history or deploy without explicit approval.

## 11. Validation Requirements

For frontend responsiveness tasks, run from the frontend directory:

```powershell
npm run build
git diff --check
git diff --stat
git status --short
```

The build must succeed before the milestone is considered implementation-complete.

Perform targeted mobile and desktop visual checks when available.

Recommended viewport widths:

- 320px
- 360px
- 390px
- 430px
- 768px
- 1024px
- 1440px

Do not claim visual verification unless it was actually performed.

The existing JavaScript bundle-size warning is known. Do not introduce unrelated bundle optimization during responsiveness milestones.

## 12. Communication and Reporting

Before implementation, inspect the relevant files and briefly explain the planned changes.

After implementation, report:

- Files modified.
- Features implemented.
- Existing functionality preserved.
- Build results.
- Git validation results.
- Outstanding issues.
- Assumptions or decisions requiring review.
- Suggested commit message.

Prioritize practical implementation over lengthy explanations.

The project owner makes final architectural, financial, security and deployment decisions.